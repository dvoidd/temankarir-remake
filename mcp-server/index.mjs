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

function assertSafeReadOnlySql(sql) {
  const cleaned = sql.trim().replace(/;+$/g, '').trim();
  if (!cleaned) throw new Error('Query tidak boleh kosong.');
  if (cleaned.includes(';')) {
    throw new Error('Multi-statement SQL tidak diizinkan.');
  }
  if (!/^(SELECT|SHOW|DESCRIBE|EXPLAIN)\b/i.test(cleaned)) {
    throw new Error('Hanya query read-only (SELECT, SHOW, DESCRIBE, EXPLAIN) yang diizinkan.');
  }
  if (/\b(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE|CREATE|REPLACE|GRANT|REVOKE|SET|CALL|INTO\s+OUTFILE|INTO\s+DUMPFILE)\b/i.test(cleaned)) {
    throw new Error('Perintah tulis atau DDL tidak diizinkan pada MCP read-only.');
  }
  for (const tbl of BLOCKED_TABLES) {
    if (new RegExp(`\\b${tbl}\\b`, 'i').test(cleaned)) {
      throw new Error(`Akses ke tabel sensitif '${tbl}' diblokir.`);
    }
  }
  if (/^SELECT\b/i.test(cleaned) && !/\bLIMIT\b/i.test(cleaned)) {
    return `${cleaned} LIMIT 100`;
  }
  return cleaned;
}

function createMcpServer() {
  const server = new McpServer({
    name: 'temankarir-remake-db',
    version: '1.0.0',
  });

  server.tool(
    'list_tables',
    'Daftar tabel publik pada database temankarir_remake beserta perkiraan jumlah baris.',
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
      return jsonResult({ database: DB_NAME, tables: results });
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
    'get_platform_stats',
    'Ringkasan metrik database temankarir_remake (program Academy, pendaftar, paket & order CV, lowongan, lamaran).',
    {},
    async () => {
      const [[academy]] = await pool.query("SELECT COUNT(*) AS total, SUM(status='open') AS open_count FROM academy_programs");
      const [[regs]] = await pool.query("SELECT COUNT(*) AS total, SUM(payment_status='paid') AS paid, SUM(payment_status='pending') AS pending, COALESCE(SUM(CASE WHEN payment_status='paid' THEN total_amount ELSE 0 END),0) AS paid_revenue FROM academy_registrations");
      const [[cvPkg]] = await pool.query('SELECT COUNT(*) AS total FROM cv_packages');
      const [[cvOrd]] = await pool.query("SELECT COUNT(*) AS total, SUM(payment_status='paid') AS paid, SUM(payment_status='pending') AS pending, COALESCE(SUM(CASE WHEN payment_status='paid' THEN total_amount ELSE 0 END),0) AS paid_revenue FROM cv_orders");
      const [[jobs]] = await pool.query('SELECT COUNT(*) AS total, SUM(is_active=1) AS active_count FROM jobs');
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
      const [programs] = await pool.query('SELECT id, slug, title, category, mode, price_idr, status, quota FROM academy_programs ORDER BY id ASC');
      let regSql = 'SELECT r.id, r.order_code, r.program_id, p.title AS program_title, r.full_name, r.email, r.whatsapp, r.package_type, r.promo_code, r.total_amount, r.payment_status, r.created_at FROM academy_registrations r LEFT JOIN academy_programs p ON p.id = r.program_id';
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
      payment_status: z.enum(['all', 'pending', 'paid', 'completed', 'cancelled']).optional().default('all'),
      limit: z.number().int().min(1).max(100).optional().default(25),
    },
    async ({ payment_status, limit }) => {
      const [packages] = await pool.query('SELECT id, slug, name, price_idr, turnaround FROM cv_packages ORDER BY id ASC');
      let sql = 'SELECT o.id, o.order_code, o.package_id, c.name AS package_name, o.full_name, o.email, o.whatsapp, o.promo_code, o.total_amount, o.payment_status, o.created_at FROM cv_orders o LEFT JOIN cv_packages c ON c.id = o.package_id';
      const params = [];
      if (payment_status !== 'all') {
        sql += ' WHERE o.payment_status = ?';
        params.push(payment_status);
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
        ? 'SELECT id, slug, title, company_name, region, work_type, salary_label, deadline, is_active FROM jobs WHERE is_active = 1 ORDER BY id DESC'
        : 'SELECT id, slug, title, company_name, region, work_type, salary_label, deadline, is_active FROM jobs ORDER BY id DESC';
      const [jobs] = await pool.query(jobSql);
      const [applications] = await pool.query(
        'SELECT a.id, a.job_id, j.title AS job_title, a.full_name, a.email, a.whatsapp, a.status, a.created_at FROM job_applications a LEFT JOIN jobs j ON j.id = a.job_id ORDER BY a.id DESC LIMIT ?',
        [limit]
      );
      return jsonResult({ jobs, applications });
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
        res.end(JSON.stringify({ status: 'ok', service: 'temankarir-remake-mcp', db: 'connected' }));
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
    console.log(`temankarir-remake-mcp listening on http://0.0.0.0:${MCP_PORT}/mcp`);
  });
}
