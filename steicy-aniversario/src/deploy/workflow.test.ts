import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Teste estático do workflow de deploy (Requisitos 2.1–2.8 e 5.2).
 * O workflow fica na raiz do Git: a partir de src/deploy/ são três níveis acima
 * (deploy -> src -> steicy-aniversario -> raiz). Se o arquivo não existir, o teste falha.
 */
const WORKFLOW_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../../.github/workflows/deploy.yml",
);

describe("workflow de deploy (.github/workflows/deploy.yml na raiz do Git)", () => {
  let yml = "";

  beforeAll(() => {
    yml = readFileSync(WORKFLOW_PATH, "utf-8");
  });

  it("existe e não está vazio", () => {
    expect(yml.length).toBeGreaterThan(0);
  });

  it("dispara em push na main e em workflow_dispatch", () => {
    expect(yml).toMatch(/^on:\s*\n\s+push:\s*\n\s+branches:\s*\[\s*main\s*\]/m);
    expect(yml).toMatch(/^\s+workflow_dispatch:/m);
  });

  it("usa apenas as ações oficiais nas versões esperadas", () => {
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
    for (const u of used) {
      expect(expected).toContain(u);
    }
  });

  it("declara as três permissões mínimas", () => {
    expect(yml).toMatch(/^permissions:\s*\n(?:\s+.*\n)*?\s+contents:\s*read\s*$/m);
    expect(yml).toMatch(/^\s+pages:\s*write\s*$/m);
    expect(yml).toMatch(/^\s+id-token:\s*write\s*$/m);
    expect(yml).not.toMatch(/:\s*write-all/);
  });

  it("usa concurrency com grupo pages e cancel-in-progress false", () => {
    expect(yml).toMatch(/^concurrency:\s*\n\s+group:\s*pages\s*\n\s+cancel-in-progress:\s*false\s*$/m);
  });

  it("executa npm ci, test:run e build, nessa ordem, com working-directory do App", () => {
    expect(yml).toMatch(/working-directory:\s*steicy-aniversario\s*$/m);
    const ci = yml.indexOf("npm ci");
    const test = yml.indexOf("npm run test:run");
    const build = yml.indexOf("npm run build");
    expect(ci).toBeGreaterThanOrEqual(0);
    expect(test).toBeGreaterThan(ci);
    expect(build).toBeGreaterThan(test);
  });

  it("envia como artefato o diretório dist do App", () => {
    expect(yml).toMatch(/^\s+path:\s*steicy-aniversario\/dist\s*$/m);
  });

  it("o job deploy depende do build e usa o ambiente github-pages", () => {
    expect(yml).toMatch(/needs:\s*build\s*$/m);
    expect(yml).toMatch(/name:\s*github-pages\s*$/m);
  });

  it("não contém segredos nem tokens", () => {
    expect(yml).not.toMatch(/secrets\./i);
    // "id-token: write" é a permissão OIDC exigida pelo Pages; qualquer outro "token" é proibido.
    expect(yml.replace(/id-token/g, "")).not.toMatch(/token/i);
    expect(yml).not.toMatch(/ghp_[A-Za-z0-9]+/);
  });
});
