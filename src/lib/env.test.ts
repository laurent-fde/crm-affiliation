import { describe, expect, it } from "vitest";
import { requireEnv } from "./env";

const NAME = "CRM_TEST_VARIABLE_DISTINCTIVE";

describe("requireEnv", () => {
  it("renvoie la valeur sans espaces autour", () => {
    expect(requireEnv(NAME, { [NAME]: "  valeur " })).toBe("valeur");
  });

  it("refuse une variable absente ou vide, en la nommant et en renvoyant à .env.example", () => {
    for (const source of [{}, { [NAME]: "   " }]) {
      expect(() => requireEnv(NAME, source)).toThrow(NAME);
      expect(() => requireEnv(NAME, source)).toThrow("(voir .env.example)");
    }
  });
});
