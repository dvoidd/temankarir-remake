import http from 'node:http';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import mysql from 'mysql2/promise';
import { z } from 'zod';

const DB_HOST = process.env.DB_HOST || '172.19.0.2';
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER || 'tkuser';
const DB_PASSWORD = process.env.DB_PASSWORD || 'tkpass_remake';
const DB_NAME = process.env.DB_NAME || 'temankarir_remake';
const MCP_PORT = Number(process.env.MCP_PORT || 8087);
const MCP_AUTH_TOKEN = process.env.MCP_AUTH_TOKEN || '';

const BLOCKED_TABLES = new Set(['admin_users', 'admin_tokens']);

const pool = mysql.createPool({
  host: DB_HOST,
  port: DB_PORT,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 5,
  charset: 'utf8mb4',
});

function jsonResult(data) {
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

function errorResult(message) {
  return {
    isError: true,
    content: [{ type: 'text', text: message }],
  };
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

function checkBlockedTables(sql) {
  for (const tbl of BLOCKED_TABLES) {
    if (new RegExp(`\\b${tbl}\\b`, 'i').test(sql)) {
      throw new Error(`Akses ke tabel sensitif '${tbl}' diblokir.`);
    }
  }
}

function assertSafeReadOnlySql(sql) {
  const cleaned = sql.trim().replace(/;+$/g, '').trim();
  if (!cleaned) throw new Error('Query tidak boleh kosong.');
  if (cleaned.includes(';')) {
    throw new Error('Multi-statement SQL tidak diizinkan.');
  }
  if (!/^(SELECT|SHOW|DESCRIBE|EXPLAIN)\b/i.test(cleaned)) {
    throw new Error('Hanya query read-only (SELECT, SHOW, DESCRIBE, EXPLAIN) yang diizinkan di tool ini.');
  }
  if (/\b(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE|CREATE|REPLACE|GRANT|REVOKE|SET|CALL|INTO\s+OUTFILE|INTO\s+DUMPFILE)\b/i.test(cleaned)) {
    throw new Error('Perintah tulis atau DDL tidak diizinkan di query_readonly. Gunakan execute_write untuk INSERT/UPDATE/DELETE.');
  }
  checkBlockedTables(cleaned);
  if (/^SELECT\b/i.test(cleaned) && !/\bLIMIT\b/i.test(cleaned)) {
    return `${cleaned} LIMIT 100`;
  }
  return cleaned;
}

function assertSafeWriteSql(sql) {
  const cleaned = sql.trim().replace(/;+$/g, '').trim();
  if (!cleaned) throw new Error('Query tidak boleh kosong.');
  if (cleaned.includes(';')) {
    throw new Error('Multi-statement SQL tidak diizinkan.');
  }
  if (!/^(INSERT|UPDATE|DELETE)\b/i.test(cleaned)) {
    throw new Error('execute_write hanya mengizinkan INSERT, UPDATE, atau DELETE.');
  }
  if (/\b(DROP|ALTER|TRUNCATE|CREATE|GRANT|REVOKE|INTO\s+OUTFILE|INTO\s+DUMPFILE)\b/i.test(cleaned)) {
    throw new Error('Perintah DDL/sistem (DROP, ALTER, TRUNCATE, CREATE, GRANT) diblokir.');
  }
  if (/^(UPDATE|DELETE)\b/i.test(cleaned) && !/\bWHERE\b/i.test(cleaned)) {
    throw new Error('UPDATE dan DELETE wajib menyertakan klausa WHERE demi keamanan.');
  }
  checkBlockedTables(cleaned);
  return cleaned;
}

function createMcpServer() {
  const server = new McpServer({
    name: 'temankarir-remake-db',
    version: '1.1.0',
  });

  server.tool(
    'list_tables',
    'Daftar tabel publik pada database temankarir_remake beserta jumlah baris.',
    {},
    async () => {
      const [rows] = await pool.query('SHOW TABLES');
      const tables = rows
        .map((r) => Object.values(r)[0])
        .filter((name) => !BLOCKED_TABLES.has(String(name)));
      const results = [];
      for (const table of tables) {
        const [cntRows] = await pool.query(`SELECT COUNT(*) AS total FROM \`${table}\``);
        results.push({ table, rows: cntRows[0]?.total ?? 0 });
      }
      return jsonResult({ database: DB_NAME, mode: 'read-write', tables: results });
    }
  );

  server.tool(
    'describe_table',
    'Lihat struktur kolom, tipe data, dan key dari sebuah tabel di temankarir_remake.',
    {
      table: z.string().regex(/^[a-zA-Z0-9_]+$/).describe('Nama tabel (misal: jobs, academy_programs, cv_orders)'),
    },
    async ({ table }) => {
      if (BLOCKED_TABLES.has(table)) {
        return errorResult(`Akses ke tabel sensitif '${table}' diblokir.`);
      }
      const [columns] = await pool.query(`SHOW COLUMNS FROM \`${table}\``);
      return jsonResult({ table, columns });
    }
  );

  server.tool(
    'query_readonly',
    'Jalankan query SQL read-only (SELECT/SHOW/DESCRIBE/EXPLAIN) ke database temankarir_remake.',
    {
      sql: z.string().describe('Query SQL read-only. Otomatis diberi LIMIT 100 jika SELECT belum memiliki LIMIT.'),
    },
    async ({ sql }) => {
      try {
        const safeSql = assertSafeReadOnlySql(sql);
        const [rows] = await pool.query(safeSql);
        return jsonResult({ sql: safeSql, row_count: Array.isArray(rows) ? rows.length : 0, rows });
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err));
      }
    }
  );

  server.tool(
    'execute_write',
    'Jalankan query SQL tulis (INSERT, UPDATE, DELETE) ke database temankarir_remake. UPDATE/DELETE wajib memakai WHERE; DDL & tabel admin diblokir.',
    {
      sql: z.string().describe('Query INSERT, UPDATE, atau DELETE.'),
    },
    async ({ sql }) => {
      try {
        const safeSql = assertSafeWriteSql(sql);
        const [result] = await pool.query(safeSql);
        return jsonResult({
          sql: safeSql,
          affected_rows: result.affectedRows ?? 0,
          insert_id: result.insertId ?? null,
          changed_rows: result.changedRows ?? 0,
        });
      } catch (err) {
        return errorResult(err instanceof Error ? err.message : String(err));
      }
    }
  );

  server.tool(
    'get_platform_stats',
    'Ringkasan metrik database temankarir_remake (program Academy, pendaftar, paket & order CV, lowongan, lamaran).',
    {},
    async () => {
      const [[academy]] = await pool.query("SELECT COUNT(*) AS total, SUM(status='open') AS open_count FROM academy_programs");
      const [[regs]] = await pool.query("SELECT COUNT(*) AS total, SUM(payment_status='paid') AS paid, SUM(payment_status='pending') AS pending, COALESCE(SUM(CASE WHEN payment_status='paid' THEN total_amount ELSE 0 END),0) AS paid_revenue FROM academy_registrations");
      const [[cvPkg]] = await pool.query('SELECT COUNT(*) AS total FROM cv_packages');
      const [[cvOrd]] = await pool.query("SELECT COUNT(*) AS total, SUM(status='completed') AS completed, SUM(status='pending') AS pending, COALESCE(SUM(CASE WHEN status IN ('in_review','completed') THEN total_amount ELSE 0 END),0) AS active_revenue FROM cv_orders");
      const [[jobs]] = await pool.query("SELECT COUNT(*) AS total, SUM(status='active') AS active_count FROM jobs");
      const [[apps]] = await pool.query('SELECT COUNT(*) AS total FROM job_applications');
      return jsonResult({
        academy_programs: academy,
        academy_registrations: regs,
        cv_packages: cvPkg,
        cv_orders: cvOrd,
        jobs,
        job_applications: apps,
      });
    }
  );

  server.tool(
    'get_academy_overview',
    'Ambil daftar program Academy dan data pendaftar terbaru (opsional filter payment_status).',
    {
      payment_status: z.enum(['all', 'pending', 'paid', 'cancelled']).optional().default('all'),
      limit: z.number().int().min(1).max(100).optional().default(25),
    },
    async ({ payment_status, limit }) => {
      const [programs] = await pool.query('SELECT id, slug, title, category, mode, schedule_label, price, original_price, status, is_featured FROM academy_programs ORDER BY id ASC');
      let regSql = 'SELECT r.id, r.registration_code, r.program_id, p.title AS program_title, r.full_name, r.email, r.whatsapp, r.package_type, r.promo_code, r.total_amount, r.payment_status, r.created_at FROM academy_registrations r LEFT JOIN academy_programs p ON p.id = r.program_id';
      const params = [];
      if (payment_status !== 'all') {
        regSql += ' WHERE r.payment_status = ?';
        params.push(payment_status);
      }
      regSql += ' ORDER BY r.id DESC LIMIT ?';
      params.push(limit);
      const [registrations] = await pool.query(regSql, params);
      return jsonResult({ programs, registrations });
    }
  );

  server.tool(
    'get_cv_orders',
    'Ambil daftar paket CV dan pesanan Teman Buat CV terbaru.',
    {
      status: z.enum(['all', 'pending', 'in_review', 'completed']).optional().default('all'),
      limit: z.number().int().min(1).max(100).optional().default(25),
    },
    async ({ status, limit }) => {
      const [packages] = await pool.query('SELECT id, slug, name, price, original_price, turnaround, is_popular FROM cv_packages ORDER BY id ASC');
      let sql = 'SELECT o.id, o.order_code, o.package_id, c.name AS package_name, o.full_name, o.email, o.whatsapp, o.target_role, o.promo_code, o.total_amount, o.status, o.created_at FROM cv_orders o LEFT JOIN cv_packages c ON c.id = o.package_id';
      const params = [];
      if (status !== 'all') {
        sql += ' WHERE o.status = ?';
        params.push(status);
      }
      sql += ' ORDER BY o.id DESC LIMIT ?';
      params.push(limit);
      const [orders] = await pool.query(sql, params);
      return jsonResult({ packages, orders });
    }
  );

  server.tool(
    'get_jobs_and_applications',
    'Ambil daftar lowongan kerja dan lamaran pelamar terbaru.',
    {
      active_only: z.boolean().optional().default(true),
      limit: z.number().int().min(1).max(100).optional().default(25),
    },
    async ({ active_only, limit }) => {
      const jobSql = active_only
        ? "SELECT id, slug, title, company, location, region, work_type, work_mode, salary_range, deadline, source, external_apply_url, status FROM jobs WHERE status = 'active' ORDER BY id DESC"
        : 'SELECT id, slug, title, company, location, region, work_type, work_mode, salary_range, deadline, source, external_apply_url, status FROM jobs ORDER BY id DESC';
      const [jobs] = await pool.query(jobSql);
      const [applications] = await pool.query(
        'SELECT a.id, a.application_code, a.job_id, j.title AS job_title, a.full_name, a.email, a.whatsapp, a.status, a.created_at FROM job_applications a LEFT JOIN jobs j ON j.id = a.job_id ORDER BY a.id DESC LIMIT ?',
        [limit]
      );
      return jsonResult({ jobs, applications });
    }
  );

  server.tool(
    'create_job',
    'Tambahkan lowongan kerja baru ke tabel jobs di temankarir_remake.',
    {
      title: z.string().min(2).max(180),
      company: z.string().min(2).max(160),
      location: z.string().min(2).max(120),
      region: z.string().min(2).max(60),
      work_type: z.enum(['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance']).optional().default('Full-time'),
      work_mode: z.enum(['On-site', 'Hybrid', 'Remote']).optional().default('On-site'),
      salary_range: z.string().max(100).optional(),
      deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe('Format YYYY-MM-DD'),
      description: z.string().min(5),
      requirements: z.array(z.string()).min(1),
      slug: z.string().max(150).optional(),
      is_verified: z.boolean().optional().default(true),
      source: z.string().max(60).optional().default('Talenika'),
      external_apply_url: z.string().url().max(255).optional(),
    },
    async (input) => {
      const finalSlug = input.slug || `${slugify(input.title)}-${Date.now().toString(36)}`;
      const [res] = await pool.query(
        `INSERT INTO jobs (slug, title, company, location, region, work_type, work_mode, salary_range, deadline, description, requirements, is_verified, source, external_apply_url, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
        [
          finalSlug,
          input.title,
          input.company,
          input.location,
          input.region,
          input.work_type,
          input.work_mode,
          input.salary_range ?? null,
          input.deadline,
          input.description,
          JSON.stringify(input.requirements),
          input.is_verified ? 1 : 0,
          input.source,
          input.external_apply_url ?? null,
        ]
      );
      return jsonResult({ created: true, id: res.insertId, slug: finalSlug });
    }
  );

  server.tool(
    'create_academy_program',
    'Tambahkan program pelatihan Academy baru ke tabel academy_programs.',
    {
      title: z.string().min(2).max(200),
      category: z.enum(['intensif', 'online', 'roadshow', 'personal', 'rekaman']),
      mode: z.string().min(2).max(100),
      schedule_label: z.string().min(2).max(150),
      price: z.number().int().min(0),
      original_price: z.number().int().min(0).optional(),
      price_note: z.string().max(120).optional(),
      summary: z.string().min(5),
      highlights: z.array(z.string()).min(1),
      status: z.enum(['open', 'soon', 'closed']).optional().default('open'),
      is_featured: z.boolean().optional().default(false),
      slug: z.string().max(120).optional(),
    },
    async (input) => {
      const finalSlug = input.slug || `${slugify(input.title)}-${Date.now().toString(36)}`;
      const [res] = await pool.query(
        `INSERT INTO academy_programs (slug, title, category, mode, schedule_label, price, original_price, price_note, summary, highlights, is_featured, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          finalSlug,
          input.title,
          input.category,
          input.mode,
          input.schedule_label,
          input.price,
          input.original_price ?? null,
          input.price_note ?? null,
          input.summary,
          JSON.stringify(input.highlights),
          input.is_featured ? 1 : 0,
          input.status,
        ]
      );
      return jsonResult({ created: true, id: res.insertId, slug: finalSlug });
    }
  );

  server.tool(
    'update_academy_registration_status',
    'Ubah payment_status pendaftar Academy (pending, paid, cancelled) berdasarkan id atau registration_code.',
    {
      id: z.number().int().positive().optional(),
      registration_code: z.string().optional(),
      payment_status: z.enum(['pending', 'paid', 'cancelled']),
    },
    async ({ id, registration_code, payment_status }) => {
      if (!id && !registration_code) return errorResult('Isi id atau registration_code.');
      const [res] = id
        ? await pool.query('UPDATE academy_registrations SET payment_status = ? WHERE id = ?', [payment_status, id])
        : await pool.query('UPDATE academy_registrations SET payment_status = ? WHERE registration_code = ?', [payment_status, registration_code]);
      return jsonResult({ updated: res.affectedRows > 0, affected_rows: res.affectedRows, payment_status });
    }
  );

  server.tool(
    'update_cv_order_status',
    'Ubah status order Teman Buat CV (pending, in_review, completed) berdasarkan id atau order_code.',
    {
      id: z.number().int().positive().optional(),
      order_code: z.string().optional(),
      status: z.enum(['pending', 'in_review', 'completed']),
    },
    async ({ id, order_code, status }) => {
      if (!id && !order_code) return errorResult('Isi id atau order_code.');
      const [res] = id
        ? await pool.query('UPDATE cv_orders SET status = ? WHERE id = ?', [status, id])
        : await pool.query('UPDATE cv_orders SET status = ? WHERE order_code = ?', [status, order_code]);
      return jsonResult({ updated: res.affectedRows > 0, affected_rows: res.affectedRows, status });
    }
  );

  server.tool(
    'update_job_application_status',
    'Ubah status lamaran kerja (submitted, shortlisted, rejected) berdasarkan id atau application_code.',
    {
      id: z.number().int().positive().optional(),
      application_code: z.string().optional(),
      status: z.enum(['submitted', 'shortlisted', 'rejected']),
    },
    async ({ id, application_code, status }) => {
      if (!id && !application_code) return errorResult('Isi id atau application_code.');
      const [res] = id
        ? await pool.query('UPDATE job_applications SET status = ? WHERE id = ?', [status, id])
        : await pool.query('UPDATE job_applications SET status = ? WHERE application_code = ?', [status, application_code]);
      return jsonResult({ updated: res.affectedRows > 0, affected_rows: res.affectedRows, status });
    }
  );

  return server;
}

if (process.argv.includes('--stdio')) {
  const server = createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
} else {
  const httpServer = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, mcp-session-id');
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (url.pathname === '/health') {
      try {
        await pool.query('SELECT 1');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok', service: 'temankarir-remake-mcp', mode: 'read-write', db: 'connected' }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', error: String(err) }));
      }
      return;
    }

    if (url.pathname === '/mcp') {
      if (MCP_AUTH_TOKEN) {
        const auth = req.headers.authorization || '';
        if (auth !== `Bearer ${MCP_AUTH_TOKEN}`) {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Unauthorized' }));
          return;
        }
      }

      if (req.method === 'POST') {
        let body = '';
        for await (const chunk of req) body += chunk;
        let parsed;
        try {
          parsed = JSON.parse(body || '{}');
        } catch {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid JSON body' }));
          return;
        }
        const server = createMcpServer();
        const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
        res.on('close', () => {
          transport.close().catch(() => {});
          server.close().catch(() => {});
        });
        await server.connect(transport);
        await transport.handleRequest(req, res, parsed);
        return;
      }

      res.writeHead(405, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Method not allowed. Use POST /mcp for Streamable HTTP MCP.' }));
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found', endpoints: ['/health', '/mcp'] }));
  });

  httpServer.listen(MCP_PORT, '0.0.0.0', () => {
    console.log(`temankarir-remake-mcp (read-write) listening on http://0.0.0.0:${MCP_PORT}/mcp`);
  });
}
