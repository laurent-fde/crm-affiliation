import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

// Lance le vrai script dans un dépôt git temporaire : base commitée, puis la migration du cas.
const script = fileURLToPath(new URL("../../scripts/check-migrations.sh", import.meta.url));
const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const repos: string[] = [];

// Lancé par le hook pre-commit, git exporte GIT_DIR, GIT_INDEX_FILE… : hérités, ils feraient
// écrire les commandes du test dans le vrai dépôt. Chaque processus enfant les perd.
function cleanEnv(): NodeJS.ProcessEnv {
  return Object.fromEntries(
    Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")),
  ) as NodeJS.ProcessEnv;
}

function git(cwd: string, ...args: string[]): string {
  return execFileSync("git", ["-c", "core.hooksPath=/dev/null", "-c", "commit.gpgsign=false", ...args], {
    cwd,
    env: cleanEnv(),
    encoding: "utf8",
  }).trim();
}

function repoWithBase(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "check-migrations-")));
  repos.push(dir);
  git(dir, "init", "-q");
  const top = git(dir, "rev-parse", "--show-toplevel");
  if (top !== dir) throw new Error(`Le dépôt temporaire n'est pas isolé : ${top} au lieu de ${dir}`);
  mkdirSync(join(dir, "supabase/migrations"), { recursive: true });
  writeFileSync(join(dir, "supabase/migrations/0000_base.sql"), "CREATE TABLE base (id int);\n");
  git(dir, "add", "-A");
  git(
    dir,
    "-c",
    "user.name=test",
    "-c",
    "user.email=test@example.com",
    "commit",
    "-q",
    "--no-verify",
    "-m",
    "base",
  );
  return dir;
}

function check(dir: string): number | null {
  return spawnSync("bash", [script, "HEAD"], { cwd: dir, env: cleanEnv(), encoding: "utf8" }).status;
}

function withMigration(sql: string): number | null {
  const dir = repoWithBase();
  writeFileSync(join(dir, "supabase/migrations/0001_cas.sql"), sql);
  return check(dir);
}

let realHead = "";
beforeAll(() => {
  realHead = git(repoRoot, "rev-parse", "HEAD");
});

afterEach(() => {
  for (const dir of repos.splice(0)) rmSync(dir, { recursive: true, force: true });
});

afterAll(() => {
  // Aucun cas n'a écrit dans le vrai dépôt.
  expect(git(repoRoot, "rev-parse", "HEAD")).toBe(realHead);
});

describe("check-migrations.sh", () => {
  it.each([
    ["CREATE TABLE", "CREATE TABLE contacts (id int);\n"],
    ["DROP TABLE approuvé", "-- approuvé: Laurent 2026-12-17\nDROP TABLE contacts;\n"],
    ["DELETE avec WHERE", "DELETE FROM contacts WHERE id = 1;\n"],
    ["DROP TABLE en commentaire seul", "-- DROP TABLE contacts;\nCREATE TABLE notes (id int);\n"],
  ])("accepte : %s", (_, sql) => {
    expect(withMigration(sql)).toBe(0);
  });

  it.each([
    ["DROP TABLE", "DROP TABLE contacts;\n"],
    ["DROP COLUMN", "ALTER TABLE contacts DROP COLUMN email;\n"],
    ["TRUNCATE", "TRUNCATE contacts;\n"],
    ["DELETE sans WHERE", "DELETE FROM t;\n"],
  ])("refuse sans approbation : %s", (_, sql) => {
    expect(withMigration(sql)).toBe(1);
  });

  it("refuse une migration déjà commitée puis modifiée", () => {
    const dir = repoWithBase();
    writeFileSync(join(dir, "supabase/migrations/0000_base.sql"), "CREATE TABLE base (id int, nom text);\n");
    expect(check(dir)).toBe(1);
  });

  it("reste dans son dépôt temporaire quand git exporte GIT_DIR et GIT_INDEX_FILE (hook pre-commit)", () => {
    const decoy = join(realpathSync(tmpdir()), `check-migrations-leurre-${process.pid}`);
    const saved = { dir: process.env.GIT_DIR, index: process.env.GIT_INDEX_FILE };
    process.env.GIT_DIR = decoy;
    process.env.GIT_INDEX_FILE = join(decoy, "index");
    try {
      expect(withMigration("DROP TABLE contacts;\n")).toBe(1);
    } finally {
      if (saved.dir === undefined) delete process.env.GIT_DIR;
      else process.env.GIT_DIR = saved.dir;
      if (saved.index === undefined) delete process.env.GIT_INDEX_FILE;
      else process.env.GIT_INDEX_FILE = saved.index;
    }
    expect(existsSync(decoy)).toBe(false);
  });
});
