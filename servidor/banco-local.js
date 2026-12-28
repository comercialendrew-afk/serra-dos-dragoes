// Imita o banco da Cloudflare (D1) com o SQLite que já vem no Node, para testar sem conta nem internet.
const { DatabaseSync } = require('node:sqlite'), fs = require('fs'), path = require('path');
module.exports = arquivo => {
  const d = new DatabaseSync(arquivo); if (d.prepare("SELECT 1 FROM sqlite_master WHERE name = 'contas'").get() && !d.prepare("SELECT 1 FROM pragma_table_info('contas') WHERE name = 'aceite'").get()) d.exec(fs.readFileSync(path.join(__dirname, 'muda-2.sql'), 'utf8')); d.exec(fs.readFileSync(path.join(__dirname, 'banco.sql'), 'utf8'));
  const roda = q => ({ meta: { changes: Number(d.prepare(q.sql).run(...q.a).changes) } });
  const pronto = (sql, a = []) => ({ sql, a, bind: (...b) => pronto(sql, b), first: async () => d.prepare(sql).get(...a) || null, all: async () => ({ results: d.prepare(sql).all(...a) }), run: async () => roda({ sql, a }) });
  return { prepare: sql => pronto(sql), async batch(L) { d.exec('BEGIN IMMEDIATE'); try { const r = L.map(roda); d.exec('COMMIT'); return r; } catch (e) { d.exec('ROLLBACK'); throw e; } }, fecha: () => d.close() };
};
