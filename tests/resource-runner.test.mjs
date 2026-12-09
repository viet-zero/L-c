import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { holderInfo, lockPath, withSlot } from "../scripts/loc-run.mjs";

test("a linked checkout resolves the same slot through Git's pointer files", async () => {
  const fixtures = join(process.cwd(), "test-results");
  await mkdir(fixtures, { recursive: true });
  const scratch = await mkdtemp(join(fixtures, "loc-resource-test-"));
  const main = join(scratch, "main");
  const checkout = join(scratch, "linked");
  const metadata = join(main, ".git", "worktrees", "linked");
  try {
    await mkdir(metadata, { recursive: true });
    await mkdir(checkout);
    await writeFile(join(checkout, ".git"), "gitdir: ../main/.git/worktrees/linked\n");
    await writeFile(join(metadata, "commondir"), "../..\n");
    assert.equal(lockPath(main, "heavy", scratch), lockPath(checkout, "heavy", scratch));
  } finally {
    await rm(scratch, { recursive: true });
  }
});

test("a second process cannot acquire the heavy slot, and can retry after release", async () => {
  const scratch = await mkdtemp(join(tmpdir(), "loc-resource-test-"));
  const lock = lockPath(process.cwd(), "heavy", scratch);
  const runner = new URL("../scripts/loc-run.mjs", import.meta.url).href;
  const childCode = `
    const { withSlot } = await import(process.argv[1]);
    try {
      await withSlot(process.argv[2], "db", process.cwd(), () => {});
    } catch (error) {
      process.exitCode = error.code === "LOC_SLOT_BUSY" ? 2 : 1;
    }
  `;
  const attempt = () => spawnSync(process.execPath,
    ["--input-type=module", "-e", childCode, runner, lock], { encoding: "utf8", windowsHide: true });
  try {
    await withSlot(lock, "build", process.cwd(), async () => {
      assert.equal(holderInfo(lock).pid, process.pid);
      assert.equal(attempt().status, 2);
    });
    assert.equal(attempt().status, 0);
    assert.equal(holderInfo(lock), null);
  } finally {
    await rm(scratch, { recursive: true });
  }
});

test("an incomplete lock is left intact and a failed job releases its own lock", async () => {
  const scratch = await mkdtemp(join(tmpdir(), "loc-resource-test-"));
  const shared = lockPath(process.cwd(), "heavy", scratch);
  const dev = lockPath(process.cwd(), "server", scratch);
  try {
    await writeFile(shared, "");
    await assert.rejects(withSlot(shared, "db", process.cwd(), () => {}), { code: "LOC_SLOT_BUSY" });
    assert.deepEqual(holderInfo(shared), { incomplete: true });
    await assert.rejects(withSlot(dev, "dev", process.cwd(), () => { throw new Error("child failed"); }), /child failed/);
    assert.equal(holderInfo(dev), null);
  } finally {
    await rm(scratch, { recursive: true });
  }
});
