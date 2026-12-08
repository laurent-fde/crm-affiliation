import { describe, expect, it } from "vitest";
import { requireEnv } from "./env";

describe("requireEnv", () => {
  it("renvoie la valeur sans espaces autour", () => {
    expect(requireEnv("A", { A: "  valeur " })).toBe("valeur");
  });

  it("refuse une variable absente ou vide, en nommant la variable", () => {
    expect(() => requireEnv("A", {})).toThrow("A");
    expect(() => requireEnv("A", { A: "   " })).toThrow("A");
  });
});
