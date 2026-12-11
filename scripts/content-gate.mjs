#!/usr/bin/env node
// Content gate del repo writeups: falla si encuentra flags, hashes completos,
// secretos o contenido marcado como activo. Sin dependencias (solo Node >= 18).
// Uso: node scripts/content-gate.mjs [carpeta]   (por defecto, la raíz del repo)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(process.argv[2] ?? path.join(scriptDir, ".."));
const EXT = new Set([".md", ".mdx", ".yaml", ".yml", ".txt"]);
const SKIP_DIRS = new Set([".git", "node_modules", ".github"]);

const ERROR_RULES = [
  { name: "flag", re: /\b(?:HTB|THM|CWL|FLAG|flag)\{[^}\s]{3,}\}/g, fix: "reemplazar por [REDACTED]" },
  { name: "hash-32-hex", re: /\b[a-fA-F0-9]{32}\b/g, fix: "truncar a 8 caracteres + …" },
  { name: "hash-kerberos", re: /\$krb5(?:tgs|asrep)\$[^\s]{40,}/g, fix: "dejar solo el prefijo" },
  { name: "llave-privada", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g, fix: "eliminar" },
  { name: "aws-key", re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g, fix: "eliminar y rotar la llave" },
  { name: "github-token", re: /\bgh[pousr]_[A-Za-z0-9]{36,}\b/g, fix: "eliminar y revocar el token" },
];

const IPV4 = /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g;

function isPrivateOrDoc(ip) {
  const [a, b, c] = ip.split(".").map(Number);
  return (
    a === 10 || a === 127 || a === 0 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254) ||
    (a === 192 && b === 0 && c === 2) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113) ||
    a >= 224
  );
}

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(path.join(dir, entry.name));
    } else if (EXT.has(path.extname(entry.name).toLowerCase())) {
      yield path.join(dir, entry.name);
    }
  }
}

function mask(s) {
  return s.length <= 10 ? s : `${s.slice(0, 6)}…`;
}

const errors = [];
const warnings = [];
let files = 0;

for (const file of walk(root)) {
  files++;
  const rel = path.relative(root, file);
  const text = fs.readFileSync(file, "utf8");
  const lines = text.split(/\r?\n/);

  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (fm && /^status:\s*active\b/m.test(fm[1])) {
    errors.push(`${rel}:1  [status-active]  contenido activo no se publica`);
  }

  lines.forEach((line, i) => {
    for (const r of ERROR_RULES) {
      for (const m of line.matchAll(r.re)) {
        errors.push(`${rel}:${i + 1}  [${r.name}]  "${mask(m[0])}" → ${r.fix}`);
      }
    }
    for (const m of line.matchAll(IPV4)) {
      if (!isPrivateOrDoc(m[0])) warnings.push(`${rel}:${i + 1}  [ip-publica]  ${m[0]} → ¿es un objetivo real? usa un rango de lab`);
    }
  });
}

for (const w of warnings) console.warn(`AVISO  ${w}`);
for (const e of errors) console.error(`ERROR  ${e}`);
console.log(`content-gate: ${files} archivos revisados, ${errors.length} errores, ${warnings.length} avisos`);
process.exit(errors.length ? 1 : 0);
