// Escáner de secretos sin dependencias: revisa los ficheros versionados (git ls-files).
// Sale con código 1 si encuentra algo; muestra fichero:línea con el valor enmascarado.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const PATRONES = [
  ['Clave privada', /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/],
  ['AWS access key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['Token de GitHub', /\bgh[pousr]_[A-Za-z0-9]{36,}\b|\bgithub_pat_[A-Za-z0-9_]{50,}\b/],
  ['Token de Slack', /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/],
  ['Clave de API de Google', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['Clave de Stripe', /\b[sr]k_live_[0-9A-Za-z]{16,}\b/],
  ['Clave de Anthropic/OpenAI', /\bsk-(?:ant-)?[A-Za-z0-9_-]{32,}\b/],
  ['JWT', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/],
  ['Asignación de secreto', /\b(?:password|passwd|secret|api[_-]?key|token)\b["']?\s*[:=]\s*["'][^"'\s]{12,}["']/i],
];
const BINARIOS = /\.(png|jpe?g|gif|ico|webp|woff2?|ttf|zip)$/i;
const IGNORADOS = new Set(['package-lock.json', 'scripts/secretos.mjs']);

const ficheros = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0').filter((f) => f && !BINARIOS.test(f) && !IGNORADOS.has(f));

let hallazgos = 0;
for (const f of ficheros) {
  const lineas = readFileSync(f, 'utf8').split(/\r?\n/);
  lineas.forEach((l, i) => {
    for (const [nombre, re] of PATRONES) {
      const m = re.exec(l);
      if (!m) continue;
      const v = m[0];
      const mask = v.length > 8 ? `${v.slice(0, 4)}…(${v.length})` : '…';
      console.error(`${f}:${i + 1}: ${nombre} ${mask}`);
      hallazgos++;
    }
  });
}
if (hallazgos) {
  console.error(`\n${hallazgos} posible(s) secreto(s). Rótalo(s) antes de publicar.`);
  process.exit(1);
}
console.log(`Sin secretos en ${ficheros.length} ficheros versionados.`);
