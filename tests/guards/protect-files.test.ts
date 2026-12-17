import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Lance le vrai hook avec le JSON d'un appel Edit/Write ; seul le chemin compte.
const script = fileURLToPath(new URL("../../.claude/hooks/protect-files.sh", import.meta.url));
// Sans les GIT_* hérités du hook pre-commit : le script ne voit que le JSON du cas.
const cleanEnv = Object.fromEntries(
  Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")),
) as NodeJS.ProcessEnv;

function hook(file_path: string): number | null {
  const input = JSON.stringify({ tool_name: "Write", tool_input: { file_path, content: "x" } });
  return spawnSync("bash", [script], { input, env: cleanEnv, encoding: "utf8" }).status;
}

describe("protect-files.sh", () => {
  it.each([
    ["le fichier d'env local", "/repo/.env.local"],
    ["pnpm-lock.yaml", "pnpm-lock.yaml"],
    [".husky/", ".husky/pre-commit"],
    ["supabase/migrations/meta/", "/repo/supabase/migrations/meta/_journal.json"],
    [".claude/skills/", ".claude/skills/testing-doctrine/SKILL.md"],
  ])("bloque : %s", (_, path) => {
    expect(hook(path)).toBe(2);
  });

  it.each([
    ["un fichier source", "src/x.ts"],
    [".env.example", "/repo/.env.example"],
  ])("autorise : %s", (_, path) => {
    expect(hook(path)).toBe(0);
  });
});
