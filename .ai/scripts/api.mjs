#!/usr/bin/env node
// Cliente HTTP simples para testar a API, com cookie persistido entre chamadas (login fica salvo).
// Uso:
//   node .ai/scripts/api.mjs POST /api/auth/register email=t@t.com password=12345678 displayName="Teste"
//   node .ai/scripts/api.mjs GET /api/auth/me
//   node .ai/scripts/api.mjs PUT /api/contacts/reorder 'ids:=["id1","id2"]'     (:= valor JSON cru)
//   node .ai/scripts/api.mjs GET /api/vcard/teste --raw                          (mostra corpo sem cortar)
//   node .ai/scripts/api.mjs --reset                                             (apaga cookies)
// Base: API_BASE (padrão http://localhost:3000)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const JAR = path.join(ROOT, ".ai", "sessions", "cookies.json");
const BASE = process.env.API_BASE || "http://localhost:3000";
const argv = process.argv.slice(2);

fs.mkdirSync(path.dirname(JAR), { recursive: true });
if (argv.includes("--reset")) {
  fs.rmSync(JAR, { force: true });
  console.log("Cookies apagados.");
  process.exit(0);
}

const raw = argv.includes("--raw");
const [method = "GET", urlPath = "/", ...pairs] = argv.filter((a) => a !== "--raw");
const jar = fs.existsSync(JAR) ? JSON.parse(fs.readFileSync(JAR, "utf8")) : {};

let body;
if (pairs.length === 1 && pairs[0].trim().startsWith("{")) {
  body = pairs[0];
} else if (pairs.length) {
  const obj = {};
  for (const p of pairs) {
    const json = p.indexOf(":=");
    const eq = p.indexOf("=");
    if (json > 0 && json <= eq) obj[p.slice(0, json)] = JSON.parse(p.slice(json + 2));
    else if (eq > 0) obj[p.slice(0, eq)] = p.slice(eq + 1);
  }
  body = JSON.stringify(obj);
}

const headers = {};
if (body) headers["Content-Type"] = "application/json";
const cookie = Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ");
if (cookie) headers.Cookie = cookie;

let res;
try {
  res = await fetch(BASE + urlPath, { method: method.toUpperCase(), headers, body, redirect: "manual" });
} catch {
  console.log(`ERRO: não conectou em ${BASE}. Rode: node .ai/scripts/dev-server.mjs start`);
  process.exit(1);
}

for (const sc of res.headers.getSetCookie?.() ?? []) {
  const [pair, ...attrs] = sc.split(";");
  const [name, ...rest] = pair.split("=");
  const value = rest.join("=");
  const expired = attrs.some((a) => /max-age=0/i.test(a.trim()) || /expires=thu, 01 jan 1970/i.test(a.trim()));
  if (!value || expired) delete jar[name.trim()];
  else jar[name.trim()] = value;
}
fs.writeFileSync(JAR, JSON.stringify(jar, null, 2));

const type = res.headers.get("content-type") || "";
console.log(`HTTP ${res.status} ${res.statusText}  [${type}]`);
const disp = res.headers.get("content-disposition");
if (disp) console.log(`Content-Disposition: ${disp}`);
const text = type.includes("image/png") ? `(png ${(await res.arrayBuffer()).byteLength} bytes)` : await res.text();
let pretty = text;
if (type.includes("json")) {
  try {
    pretty = JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    /* mantém texto */
  }
}
console.log(raw || pretty.length <= 1500 ? pretty : pretty.slice(0, 1500) + `\n... (+${pretty.length - 1500} chars, use --raw)`);
process.exit(res.status >= 500 ? 1 : 0);
