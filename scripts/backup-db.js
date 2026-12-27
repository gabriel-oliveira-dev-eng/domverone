const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const backupDir = path.join(__dirname, '..', 'backups');
const database = process.env.DB_NAME || 'fluxo_financeiro';
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const output = path.join(backupDir, `${database}-${stamp}.sql`);

if (!process.env.DB_PASSWORD && process.env.NODE_ENV === 'production') {
  process.stderr.write('Configure DB_PASSWORD antes de criar um backup de produção.\n');
  process.exit(1);
}

fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 });
try { fs.chmodSync(backupDir, 0o700); } catch {}
const file = fs.createWriteStream(output, { mode: 0o600, flags: 'wx' });
const args = [
  '--single-transaction', '--quick', '--routines', '--triggers', '--hex-blob',
  '--host', process.env.DB_HOST || 'localhost',
  '--port', String(process.env.DB_PORT || 3306),
  '--user', process.env.DB_USER || 'root',
  process.env.DB_NAME || 'fluxo_financeiro'
];
const child = spawn(process.env.MYSQLDUMP_PATH || 'mysqldump', args, {
  env: { ...process.env, MYSQL_PWD: process.env.DB_PASSWORD || '' },
  windowsHide: true,
  stdio: ['ignore', 'pipe', 'pipe']
});
let errorOutput = '';
child.stderr.setEncoding('utf8');
child.stderr.on('data', chunk => { errorOutput = (errorOutput + chunk).slice(-2000); });
child.stdout.pipe(file);
child.on('error', error => {
  file.destroy();
  fs.rmSync(output, { force: true });
  process.stderr.write(`Backup não iniciado: ${error.code || error.message}\n`);
  process.exitCode = 1;
});
child.on('close', code => {
  if (code !== 0) {
    file.destroy();
    fs.rmSync(output, { force: true });
    process.stderr.write(`mysqldump terminou com código ${code}. ${errorOutput.trim()}\n`);
    process.exitCode = 1;
  } else {
    file.end(() => process.stdout.write(`Backup criado em ${path.relative(process.cwd(), output)}\n`));
  }
});
