import { expect, test } from "@playwright/test";
import { GeneticAssistantPage } from "../pages/geneticAssistantPage";
import { testQueries } from "../fixtures/testData";

test.describe("CUT 1: Motor de Interpretacion Semantica (IA)", () => {
  let page: GeneticAssistantPage;

  test.beforeEach(async ({ page: playwrightPage }) => {
    page = new GeneticAssistantPage(playwrightPage);
    await page.goto();
  });

  test("ID_CUT1_01 - Escenario Positivo: Herencia Mendeliana", async () => {
    await page.sendQuery(testQueries.mendelianInheritance);
    const response = await page.waitForResponse();

    expect(response.toLowerCase()).toContain("autosomico recesivo");
    expect(response.toLowerCase()).toContain("fibrosis");
    expect(response.toLowerCase()).toMatch(/dos copias|ambos padres|25%/i);
    expect(response.toLowerCase()).not.toContain("dominante");

    await page.page.screenshot({ path: "test-results/cut1-01-response.png" });
  });

  test("ID_CUT1_02 - Escenario Negativo: Entrada Ambigua", async () => {
    await page.sendQuery(testQueries.ambiguousQuery);
    const response = await page.waitForResponse();

    const hasTechnicalTerms = /genotipo|fenotipo|alelo|mutacion/i.test(response);
    expect(hasTechnicalTerms).toBe(false);
    expect(response.length).toBeGreaterThan(100);

    await page.page.screenshot({ path: "test-results/cut1-02-response.png" });
  });

  test("ID_CUT1_03 - Escenario de Borde: Coherencia ante Reformulaciones", async () => {
    await page.sendQuery(testQueries.penetranceQuery);
    const firstResponse = await page.waitForResponse();

    await page.startNewChat();

    await page.sendQuery(testQueries.penetranceAlternative);
    const secondResponse = await page.waitForResponse();

    const firstHasPenetrance = /penetrancia/i.test(firstResponse);
    const secondHasPenetrance = /penetrancia/i.test(secondResponse);
    expect(firstHasPenetrance || secondHasPenetrance).toBeTruthy();

    expect(firstResponse.toLowerCase()).not.toContain("siempre");
    expect(secondResponse.toLowerCase()).not.toContain("siempre");
  });
});
