// Segunda conferência, aqui no GitHub, de um pacote do DIEsh antes de virar release: só programa.
// (A primeira, mais completa, roda antes de o pacote ser enviado e também procura dados da empresa embutidos.)
//   node .github/conferir.mjs <pasta com o pacote aberto>
// Recusa: arquivos de dados ou configuração, atalhos, e senhas, tokens ou chaves no meio dos arquivos.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const PASTA = path.resolve(process.argv[2]);
const problemas = [];
const PROIBIDOS = [
  [/(^|\/)app-dados\.json$/, 'fichas técnicas'],
  [/(^|\/)custos-validados\.json$/, 'custos validados'],
  [/(^|\/)horarios-lojas\.json$/, 'horários das lojas'],
  [/^pacote\/cap\/src\/[^/]+\.json$/, 'dados de cap/src'],
  [/^pacote\/cap\/index\.html$/, 'página antiga com o catálogo'],
  [/^pacote\/(cap\/)?(degust|dados|logs|reajuste|extras|horarios|config|pdv)\//, 'pasta de dados ou configuração'],
  [/^cap-next\/(degust|dados|nuvem|config|logs)\//, 'pasta de dados'],
  [/(^|\/)config\.json$/, 'configuração com senhas'],
  [/(^|\/)\.env(\.|$)/, 'variáveis de ambiente'],
  [/\.(pem|key|pfx|p12|xlsx|xls|csv|jsonl|log)$/i, 'chave, planilha ou registro'],
];
const SEGREDOS = [
  [/gh[pousr]_[A-Za-z0-9]{30,}/, 'token do GitHub'],
  [/github_pat_[A-Za-z0-9_]{40,}/, 'token do GitHub'],
  [/AIza[0-9A-Za-z_-]{35}/, 'chave do Google/Gemini'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'chave privada'],
  [/"(senha|password|degustSenha|gemini|token)"\s*:\s*"[^"]{4,}"/i, 'senha ou chave gravada'],
];
const TEXTO = /\.(m?js|cjs|json|html?|css|txt|md|bat|ps1|map|rsc|body|meta)$/i;
let n = 0;
function andar(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name), rel = path.relative(PASTA, f).split(path.sep).join('/');
    if (e.isSymbolicLink()) { problemas.push(rel + ': atalho'); continue; }
    if (e.isDirectory()) { andar(f); continue; }
    n++;
    if (/(^|\/)node_modules\//.test(rel)) continue;
    for (const [re, o] of PROIBIDOS) if (re.test(rel)) problemas.push(`${rel}: ${o}`);
    if (!TEXTO.test(e.name) || statSync(f).size > 20e6) continue;
    const t = readFileSync(f, 'utf8');
    for (const [re, o] of SEGREDOS) if (re.test(t)) problemas.push(`${rel}: ${o}`);
  }
}
andar(PASTA);
for (const f of ['versao.json', 'app/main.js', 'cap-next/server.js', 'pacote/servidor/servidor.mjs']) {
  try { statSync(path.join(PASTA, f)); } catch { problemas.push('falta ' + f + ' (não é uma versão do DIEsh)'); }
}
if (problemas.length) {
  console.error(`PACOTE RECUSADO (${problemas.length}):`);
  for (const p of problemas.slice(0, 60)) console.error('  - ' + p);
  process.exit(1);
}
console.log(`pacote conferido: ${n} arquivos, só programa`);
