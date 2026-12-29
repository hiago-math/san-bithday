import { describe, it, expect, beforeAll } from "vitest";

describe("workflow de deploy (.github/workflows/deploy.yml)", () => {
  let yml = "";

  beforeAll(async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    yml = fs.readFileSync(
      path.resolve(process.cwd(), ".github/workflows/deploy.yml"),
      "utf-8",
    );
  });

  it("dispara em push na branch main", () => {
    expect(yml).toMatch(/^on:\s*\n\s+push:\s*\n\s+branches:\s*\[\s*main\s*\]/m);
  });

  it("usa as ações oficiais nas versões esperadas", () => {
    const expected = [
      "actions/checkout@v4",
      "actions/setup-node@v4",
      "actions/configure-pages@v5",
      "actions/upload-pages-artifact@v3",
      "actions/deploy-pages@v4",
    ];
    for (const action of expected) {
      expect(yml).toMatch(new RegExp(`uses:\\s*${action}\\s*$`, "m"));
    }
    const used = [...yml.matchAll(/uses:\s*(\S+)/g)].map((m) => m[1]);
    expect([...used].sort()).toEqual([...expected].sort());
  });

  it("declara exatamente as permissões mínimas", () => {
    const block = yml.match(/^permissions:\s*\n((?:[ \t]+\S.*\n?)+)/m);
    expect(block).not.toBeNull();
    const entries = block![1]
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    expect(entries.sort()).toEqual(
      ["contents: read", "id-token: write", "pages: write"].sort(),
    );
  });

  it("não contém secrets, tokens ou credenciais", () => {
    expect(yml).not.toMatch(/secrets\./i);
    // "id-token" (permissão OIDC) é permitido; qualquer outro "token" não.
    expect(yml.replace(/id-token/g, "")).not.toMatch(/token/i);
    expect(yml).not.toMatch(/password|credential|api[_-]?key/i);
  });
});
