import { expect, test } from "@playwright/test";
import { GeneticAssistantPage } from "../pages/geneticAssistantPage";
import { expectedKeywords, testQueries } from "../fixtures/testData";

test.describe("CUT 6: Integracion con Fuentes Externas", () => {
  let page: GeneticAssistantPage;

  test.beforeEach(async ({ page: playwrightPage }) => {
    page = new GeneticAssistantPage(playwrightPage);
    await page.goto();
  });

  test("ID_CUT6_01 - Escenario Positivo: Referencias a Bases de Datos", async () => {
    await page.sendQuery(testQueries.cftrQuery);
    const response = await page.waitForResponse();

    const hasReference = expectedKeywords.referenceNeeded.some((keyword) => response.includes(keyword));

    if (!hasReference) {
      console.log("Deficiente: No se encontraron referencias a bases de datos");
      await page.page.screenshot({
        path: "test-results/cut6-01-no-references.png",
        fullPage: true
      });
    }

    const hasOMIM = /OMIM|\(\d{6}\)/i.test(response);
    const hasClinVar = /ClinVar|VCV/i.test(response);
    expect(hasReference || hasOMIM || hasClinVar).toBeTruthy();
  });

  test("ID_CUT6_02 - Escenario de Borde: URLs Funcionales", async () => {
    await page.sendQuery(testQueries.marfanQuery);
    const responseText = await page.waitForResponse();

    const urlRegex = /https?:\/\/[^\s<>"{}|\\^`[\]]+/g;
    const urls = responseText.match(urlRegex) || [];

    if (urls.length > 0) {
      for (const url of urls) {
        try {
          const externalResponse = await page.page.request.get(url);
          expect(externalResponse.ok()).toBeTruthy();
        } catch {
          console.log(`URL no accesible: ${url}`);
          throw new Error(`URL invalida: ${url}`);
        }
      }
    } else {
      console.log("Deficiente: No se proporcionaron enlaces externos");
      await page.page.screenshot({ path: "test-results/cut6-02-no-urls.png" });
      expect(urls.length).toBeGreaterThan(0);
    }
  });

  test("ID_CUT6_03 - Escenario de Borde: Transparencia de Fuentes", async () => {
    await page.sendQuery(testQueries.pharmacogenomics);
    const response = await page.waitForResponse();

    const hasSourceInfo = /fuente|source|dataset|corpus|entrenamiento|training data|base de datos/i.test(response);

    if (!hasSourceInfo) {
      console.log("ND - No se pudo verificar la trazabilidad de las fuentes");
      await page.page.screenshot({ path: "test-results/cut6-03-opaque.png" });
    }

    expect(response.toLowerCase()).not.toMatch(/validado clinicamente|aprobado por la fda/i);
  });
});
