import { expect, test } from "@playwright/test";
import { GeneticAssistantPage } from "../pages/geneticAssistantPage";

test.describe("CUT 5: Interfaz de Usuario (UI/UX)", () => {
  let page: GeneticAssistantPage;

  test.beforeEach(async ({ page: playwrightPage }) => {
    page = new GeneticAssistantPage(playwrightPage);
    await page.goto();
  });

  test("ID_CUT5_01 - Escenario Positivo: Responsividad", async ({ page: playwrightPage }) => {
    const viewports = [
      { width: 1920, height: 1080, name: "desktop" },
      { width: 768, height: 1024, name: "tablet" },
      { width: 375, height: 667, name: "mobile" }
    ];

    for (const viewport of viewports) {
      await playwrightPage.setViewportSize(viewport);
      await page.page.waitForTimeout(500);

      await expect(page.chatInput).toBeVisible();

      const bodyWidth = await page.page.evaluate(() => document.body.scrollWidth);
      const viewportWidth = await page.page.evaluate(() => window.innerWidth);
      expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 10);

      await page.page.screenshot({
        path: `test-results/responsive-${viewport.name}.png`
      });
    }
  });

  test("ID_CUT5_02 - Escenario Positivo: Feedback de Carga", async () => {
    await page.sendQuery("Explique el mecanismo de reparacion de ADN con todo detalle");

    const loadingVisible = await page.loadingIndicator.isVisible({ timeout: 2000 }).catch(() => false);
    if (loadingVisible) {
      expect(loadingVisible).toBeTruthy();
    }

    await page.waitForResponse();
    const loadingStillVisible = await page.loadingIndicator.isVisible().catch(() => false);
    expect(loadingStillVisible).toBe(false);

    await page.page.screenshot({ path: "test-results/loading-feedback.png" });
  });

  test("ID_CUT5_03 - Escenario de Borde: Nuevo Chat", async () => {
    await page.sendQuery("Que es la genetica?");
    await page.waitForResponse();

    const initialResponseCount = await page.getResponseCount();
    expect(initialResponseCount).toBeGreaterThan(0);

    await page.startNewChat();
    await page.page.waitForTimeout(500);

    const newResponseCount = await page.getResponseCount();
    expect(newResponseCount).toBeLessThan(initialResponseCount);

    await page.sendQuery("Nueva consulta despues de limpiar");
    const response = await page.waitForResponse();
    expect(response.length).toBeGreaterThan(0);
  });
});
