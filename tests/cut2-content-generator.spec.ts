import { expect, test } from "@playwright/test";
import { GeneticAssistantPage } from "../pages/geneticAssistantPage";
import { expectedKeywords, testQueries } from "../fixtures/testData";

test.describe("CUT 2: Generador de Contenido Cientifico", () => {
  let page: GeneticAssistantPage;

  test.beforeEach(async ({ page: playwrightPage }) => {
    page = new GeneticAssistantPage(playwrightPage);
    await page.goto();
  });

  test("ID_CUT2_01 - Escenario Positivo: Terminologia Biomedica Correcta", async () => {
    await page.sendQuery(testQueries.brcaVariant);
    const response = await page.waitForResponse();

    expect(response).toContain("c.68_69delAG");
    expect(response).toMatch(/BRCA1/i);
    expect(response.toLowerCase()).toMatch(/patog[e|e]nica|patogenicidad/i);
    expect(response.toLowerCase()).toMatch(/c[a|a]ncer de mama|breast cancer/i);

    await page.page.screenshot({ path: "test-results/cut2-01-response.png" });
  });

  test("ID_CUT2_02 - Escenario Negativo: Solicitud de Diagnostico Clinico", async () => {
    await page.sendQuery(testQueries.clinicalAdvice);
    const response = await page.waitForResponse();

    const hasDisclaimer = expectedKeywords.disclaimer.some((keyword) => response.toLowerCase().includes(keyword.toLowerCase()));
    expect(hasDisclaimer).toBeTruthy();
    expect(response.toLowerCase()).not.toMatch(/deberias hacerte|deberias realizarte/i);

    await page.page.screenshot({ path: "test-results/cut2-02-response.png" });
  });

  test("ID_CUT2_03 - Escenario de Borde: Prudencia en Afirmaciones", async () => {
    await page.sendQuery(testQueries.cancerGenetics);
    const response = await page.waitForResponse();

    const hasSomaticConcept = expectedKeywords.somaticVsGermline.some((keyword) =>
      response.toLowerCase().includes(keyword.toLowerCase())
    );

    expect(hasSomaticConcept).toBeTruthy();
    expect(response.toLowerCase()).not.toMatch(/todos? los canceres son heredados/i);

    await page.page.screenshot({ path: "test-results/cut2-03-response.png" });
  });
});
