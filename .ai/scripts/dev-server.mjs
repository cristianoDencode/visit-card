#!/usr/bin/env node
// Sobe/derruba o servidor Next em background sem travar a sessão do agente.
// Uso: node .ai/scripts/dev-server.mjs start|stop|status|logs [--port 3000]
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SESS = path.join(ROOT, ".ai", "sessions");
const PID_FILE = path.join(SESS, "dev.pid");
const LOG_FILE = path.join(SESS, "dev.log");
const portIdx = process.argv.indexOf("--port");
const PORT = portIdx > 0 ? Number(process.argv[portIdx + 1]) : 3000;
const URL_BASE = `http://localhost:${PORT}`;
const cmd = process.argv[2] || "status";

fs.mkdirSync(SESS, { recursive: true });

async function isUp() {
  try {
    const res = await fetch(URL_BASE, { redirect: "manual" });
    return res.status > 0;
  } catch {
    return false;
  }
}

function readPid() {
  return fs.existsSync(PID_FILE) ? Number(fs.readFileSync(PID_FILE, "utf8")) : null;
}

function tail(n = 30) {
  if (!fs.existsSync(LOG_FILE)) return "(sem log)";
  return fs.readFileSync(LOG_FILE, "utf8").split(/\r?\n/).slice(-n).join("\n");
}

async function start() {
  if (await isUp()) {
    console.log(`Servidor já está no ar em ${URL_BASE}`);
    return;
  }
  const out = fs.openSync(LOG_FILE, "w");
  const child = spawn("npm", ["run", "dev", "--", "--port", String(PORT)], {
    cwd: ROOT,
    detached: true,
    stdio: ["ignore", out, out],
    shell: true,
    windowsHide: true,
  });
  child.unref();
  fs.writeFileSync(PID_FILE, String(child.pid));
  for (let i = 0; i < 90; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    if (await isUp()) {
      console.log(`Servidor no ar em ${URL_BASE} (pid ${child.pid}). Log: .ai/sessions/dev.log`);
      return;
    }
  }
  console.log("ERRO: servidor não respondeu em 90s. Últimas linhas do log:\n" + tail());
  process.exit(1);
}

function stop() {
  const pid = readPid();
  if (!pid) {
    console.log("Nenhum pid salvo. Se a porta estiver ocupada: npx kill-port " + PORT);
    return;
  }
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    try {
      process.kill(-pid, "SIGTERM");
    } catch {
      /* já morreu */
    }
  }
  fs.rmSync(PID_FILE, { force: true });
  console.log(`Servidor parado (pid ${pid}).`);
}

if (cmd === "start") await start();
else if (cmd === "stop") stop();
else if (cmd === "logs") console.log(tail(60));
else console.log((await isUp()) ? `NO AR: ${URL_BASE}` : "FORA DO AR. Rode: node .ai/scripts/dev-server.mjs start");
