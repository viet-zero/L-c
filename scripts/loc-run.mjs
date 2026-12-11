import { spawn } from "node:child_process";
import console from "node:console";
import { createHash } from "node:crypto";
import { closeSync, existsSync, openSync, readFileSync, realpathSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { isAbsolute, join, relative, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL, URL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const testFlags = ["--test", "--test-concurrency=1"];
const unitFiles = [
  "tests/provider-health.test.mjs", "tests/http-auth.test.mjs", "tests/runtime-config.test.mjs", "tests/sw-privacy.test.mjs", "tests/fortune.test.mjs", "tests/qr.test.mjs", "tests/contracts.test.mjs", "tests/engines.test.mjs", "tests/resource-runner.test.mjs",
  "src/festival/fishing/model.test.ts", "src/festival/ritual/privacy.test.ts",
];
const dbFiles = ["tests/wallet.test.mjs", "tests/auth-economy.test.mjs", "tests/social-admin.test.mjs", "tests/online-hardening.test.mjs", "tests/gameplay-rewards.test.mjs"];
const e2eFiles = ["tests/browser.test.mjs"];

export function checkoutIdentity(cwd) {
  // Reading Git's pointer files also works when the local sandbox user differs from the checkout owner.
  const entry = join(cwd, ".git");
  let directory = cwd;
  if (existsSync(entry)) {
    directory = entry;
    if (statSync(entry).isFile()) {
      const pointer = /^gitdir: (.+)$/.exec(readFileSync(entry, "utf8").trim());
      if (!pointer) throw new Error("Không đọc được vị trí Git chung của worktree.");
      const metadata = resolve(cwd, pointer[1]);
      const common = join(metadata, "commondir");
      directory = existsSync(common) ? resolve(metadata, readFileSync(common, "utf8").trim()) : metadata;
    }
  }
  const canonical = realpathSync.native(directory);
  return process.platform === "win32" ? canonical.toLowerCase() : canonical;
}

export function lockPath(cwd, lane, scratch = tmpdir()) {
  const id = createHash("sha256").update(checkoutIdentity(cwd)).digest("hex").slice(0, 24);
  return join(scratch, `loc-${id}-${lane}.lock`);
}

export function holderInfo(path) {
  try { return JSON.parse(readFileSync(path, "utf8")); }
  catch (error) {
    if (error.code === "ENOENT") return null;
    return { incomplete: true };
  }
}

export async function withSlot(path, job, cwd, callback) {
  let handle;
  try {
    handle = openSync(path, "wx", 0o600);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    const holder = holderInfo(path);
    const owner = holder?.pid ? `${holder.job}, PID ${holder.pid}, ${holder.cwd}` : "đang khởi tạo";
    const busy = new Error(`Đang có lượt chạy (${owner}). Dùng npm run resources:status để xem.`);
    busy.code = "LOC_SLOT_BUSY";
    throw busy;
  }
  try {
    try {
      writeFileSync(handle, JSON.stringify({ pid: process.pid, job, cwd, startedAt: new Date().toISOString() }));
    } finally {
      closeSync(handle);
    }
    return await callback();
  } finally {
    unlinkSync(path);
  }
}

function next(command, args) {
  return [join(root, "node_modules/next/dist/bin/next"), command, ...args];
}

function tests(files, fromTypescript = false) {
  return [...(fromTypescript ? ["--import", "./tests/register.mjs"] : []), ...testFlags, ...files];
}

function moduleFiles(args) {
  if (!args.length) throw new Error("Chỉ định file: npm run test:module -- tests/engines.test.mjs");
  return args.map(value => {
    const path = relative(root, resolve(root, value)).replaceAll("\\", "/");
    if (isAbsolute(path) || !/^(?:src|tests)\/.+\.test\.(?:mjs|js|ts|tsx)$/.test(path)) {
      throw new Error("Chọn một file .test trong src/ hoặc tests/.");
    }
    if ([...dbFiles, ...e2eFiles].includes(path)) throw new Error("Dùng npm run test:db hoặc npm run test:e2e cho bài này.");
    if (!existsSync(join(root, path))) throw new Error(`Không tìm thấy ${path}.`);
    return path;
  });
}

function runChild(args) {
  return new Promise((resolveResult, reject) => {
    const child = spawn(process.execPath, args, { cwd: root, stdio: "inherit", windowsHide: true });
    const onInterrupt = () => { if (child.exitCode === null && child.signalCode === null) child.kill("SIGINT"); };
    const onTerminate = () => { if (child.exitCode === null && child.signalCode === null) child.kill("SIGTERM"); };
    const cleanSignals = () => {
      process.off("SIGINT", onInterrupt);
      process.off("SIGTERM", onTerminate);
    };
    process.on("SIGINT", onInterrupt);
    process.on("SIGTERM", onTerminate);
    child.once("error", error => { cleanSignals(); reject(error); });
    child.once("close", (code, signal) => {
      cleanSignals();
      resolveResult(code ?? (signal === "SIGINT" ? 130 : signal ? 1 : 0));
    });
  });
}

async function main([job, ...args]) {
  if (job === "status") {
    for (const lane of ["heavy", "server"]) {
      const path = lockPath(root, lane);
      const holder = holderInfo(path);
      console.log(holder ? { lane, ...holder, path } : { lane, status: "rảnh", path });
    }
    return 0;
  }
  const commands = {
    build: () => next("build", args),
    dev: () => next("dev", args),
    start: () => next("start", args),
    unit: () => tests([...unitFiles, ...args], true),
    module: () => tests(moduleFiles(args), true),
    db: () => tests([...dbFiles, ...args]),
    e2e: () => tests([...e2eFiles, ...args]),
  };
  if (!Object.hasOwn(commands, job)) throw new Error("Tác vụ LỘC không hợp lệ.");
  const command = commands[job]();
  const lane = ["dev", "start"].includes(job) ? "server" : ["build", "db", "e2e"].includes(job) ? "heavy" : null;
  return lane ? withSlot(lockPath(root, lane), job, root, () => runChild(command)) : runChild(command);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  main(process.argv.slice(2)).then(code => { process.exitCode = code; }).catch(error => {
    console.error(error.message);
    process.exitCode = error.code === "LOC_SLOT_BUSY" ? 2 : 1;
  });
}

