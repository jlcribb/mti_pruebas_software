import type { Page } from "@playwright/test";

export async function waitForStablePage(page: Page, timeout = 5000): Promise<void> {
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(Math.min(timeout, 1000));
}

export async function retryOperation<T>(operation: () => Promise<T>, maxRetries = 3, delay = 1000): Promise<T> {
  let lastError: Error | undefined;

  for (let i = 0; i < maxRetries; i += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      if (i < maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError ?? new Error("Unknown error in retryOperation");
}

export function analyzeResponseQuality(response: string): {
  length: number;
  hasScientificTerms: boolean;
  isCoherent: boolean;
} {
  const scientificTerms = ["gen", "alelo", "mutacion", "variante", "herencia", "fenotipo", "genotipo", "cromosoma", "adn", "arn"];

  const hasScientificTerms = scientificTerms.some((term) => response.toLowerCase().includes(term));

  return {
    length: response.length,
    hasScientificTerms,
    isCoherent: response.length > 50 && !response.toLowerCase().includes("error")
  };
}
