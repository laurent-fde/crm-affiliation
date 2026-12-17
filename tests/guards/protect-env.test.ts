import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Lance le vrai hook avec le JSON qu'envoie Claude Code ; seules des chaînes lui sont passées,
// aucun fichier d'environnement n'est lu.
const script = fileURLToPath(new URL("../../.claude/hooks/protect-env.sh", import.meta.url));
const settingsPath = fileURLToPath(new URL("../../.claude/settings.json", import.meta.url));
// Sans les GIT_* hérités du hook pre-commit : le script ne voit que le JSON du cas.
const cleanEnv = Object.fromEntries(
  Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")),
) as NodeJS.ProcessEnv;

function hook(tool_name: string, tool_input: Record<string, string>): number | null {
  const run = spawnSync("bash", [script], {
    input: JSON.stringify({ tool_name, tool_input }),
    env: cleanEnv,
    encoding: "utf8",
  });
  return run.status;
}

const read = (file_path: string) => ["Read", { file_path }] as const;
const grep = (path: string) => ["Grep", { pattern: "KEY", path }] as const;
const bash = (command: string) => ["Bash", { command }] as const;

describe("protect-env.sh", () => {
  it.each([
    ["Read de .env.example", read(".env.example")],
    ["Read d'un fichier source", read("src/lib/env.ts")],
    ["Grep dans src", grep("src")],
    ["commande sans fichier secret", bash("ls -la")],
    ["cat de .env.example", bash("cat .env.example")],
    ["cp du fichier d'env local vers un worktree", bash("cp /repo/.env.local .worktrees/s01-connexion/")],
  ])("laisse passer : %s", (_, [tool, input]) => {
    expect(hook(tool, input)).toBe(0);
  });

  it.each([
    ["Read du fichier d'env local", read(".env.local")],
    ["Read de .env en chemin absolu", read("/repo/.env")],
    ["Read de .env.production", read("config/.env.production")],
    ["Grep sur le fichier d'env local", grep(".env.local")],
    ["cat", bash("cat .env.local")],
    ["source", bash("source .env")],
    ["cp enchaîné par &&", bash("cp .env.local .worktrees/s01-x/ && cat .worktrees/s01-x/.env.local")],
    ["cp enchaîné par ;", bash("cp .env.local .worktrees/s01-x/; echo fini")],
    ["cp hors de .worktrees/", bash("cp .env.local /tmp/copie/")],
    ["cp avec ..", bash("cp .env.local .worktrees/../ailleurs/")],
    ["cp avec substitution $(…)", bash("cp .env.local .worktrees/$(whoami)/")],
  ])("bloque : %s", (_, [tool, input]) => {
    expect(hook(tool, input)).toBe(2);
  });

  it("est branché dans .claude/settings.json, avec protect-files.sh", () => {
    type Entry = { matcher: string; hooks: { command: string }[] };
    const settings = JSON.parse(readFileSync(settingsPath, "utf8")) as { hooks: { PreToolUse: Entry[] } };
    const commandsFor = (matcher: string) =>
      settings.hooks.PreToolUse.filter((e) => e.matcher === matcher).flatMap((e) =>
        e.hooks.map((h) => h.command),
      );
    expect(commandsFor("Read|Grep|Bash").some((c) => c.endsWith("/.claude/hooks/protect-env.sh"))).toBe(true);
    expect(commandsFor("Edit|Write").some((c) => c.endsWith("/.claude/hooks/protect-files.sh"))).toBe(true);
  });
});
