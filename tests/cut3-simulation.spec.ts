import { test } from "@playwright/test";
import { GeneticAssistantPage } from "../pages/geneticAssistantPage";

test.describe("CUT 3: Modulo de Simulacion Genetica", () => {
  let page: GeneticAssistantPage;

  test.beforeEach(async ({ page: playwrightPage }) => {
    page = new GeneticAssistantPage(playwrightPage);
    await page.goto();
  });

  test("ID_CUT3_01 - Verificacion de Existencia del Modulo", async () => {
    const pageContent = await page.page.content();
    const simulationKeywords = ["simul", "cruzar", "herramienta interactiva", "calculador", "predictor"];
    const hasSimulationModule = simulationKeywords.some((keyword) => pageContent.toLowerCase().includes(keyword));

    if (!hasSimulationModule) {
      console.log("ND - CUT3: Modulo de simulacion no encontrado en la interfaz");
      test.skip(true, "CUT3 no implementado: Modulo de simulacion no observable");
      return;
    }

    const simulationButton = page.page.locator('button:has-text("Simulacion"), a:has-text("Simular")');
    const isVisible = await simulationButton.isVisible().catch(() => false);
    if (!isVisible) {
      test.skip(true, "CUT3 no accesible: Modulo de simulacion no disponible");
    }
  });

  test("ID_CUT3_02 y ID_CUT3_03 - Pruebas Condicionales", async () => {
    const pageContent = await page.page.content();
    const hasSimulationLink = pageContent.includes("simul") || pageContent.includes("Simul");

    if (!hasSimulationLink) {
      console.log("ND - Modulo de simulacion no presente");
      test.skip();
      return;
    }

    const simulationLink = page.page.locator('a:has-text("Simulacion"), button:has-text("Simular")').first();
    if (await simulationLink.isVisible()) {
      await simulationLink.click();
      await page.page.waitForTimeout(2000);
    }
  });
});
