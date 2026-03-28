import { test, expect, Locator } from '@playwright/test';

test.describe('Prueba de Humo - Versión Simplificada', () => {
  test('Verificar funcionalidad básica del chat', async ({ page }) => {
    test.setTimeout(60000);
    
    console.log('\n🚀 Iniciando prueba de humo...\n');
    
    // 1. Navegar a la página
    console.log('1. Navegando...');
    await page.goto('https://genetic-assistant-ai.web.app/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2000);
    
    // 2. Encontrar el campo de texto
    console.log('2. Buscando campo de texto...');
    const inputSelectors = [
      'input[type="text"]',
      'textarea',
      'input:not([type="button"])',
      '[contenteditable="true"]',
      'input'
    ];
    
    let inputField: Locator | null = null;
    for (const selector of inputSelectors) {
      const element = page.locator(selector).first();
      const count = await element.count();
      const isVisible = count > 0 && await element.isVisible().catch(() => false);
      
      if (isVisible) {
        inputField = element;
        console.log(`✅ Campo encontrado con selector: ${selector}`);
        break;
      }
    }
    
    if (!inputField) {
      throw new Error('No se pudo encontrar el campo de texto');
    }
    
    // 3. Escribir mensaje
    console.log('3. Escribiendo mensaje...');
    await inputField.click();
    await inputField.fill('¿Qué es la genética?');
    await page.waitForTimeout(500);
    
    // 4. Enviar mensaje
    console.log('4. Enviando mensaje...');
    
    // Intentar diferentes formas de enviar
    const buttonSelectors = [
      'button[type="submit"]',
      'button:has-text("Send")',
      'button:has-text("Enviar")',
      'button:has-text("→")'
    ];
    
    let sent = false;
    for (const selector of buttonSelectors) {
      const button = page.locator(selector).first();
      const count = await button.count();
      const isVisible = count > 0 && await button.isVisible().catch(() => false);
      
      if (isVisible) {
        await button.click();
        sent = true;
        console.log(`✅ Enviado con botón: ${selector}`);
        break;
      }
    }
    
    if (!sent) {
      console.log('⌨️ Usando Enter para enviar');
      await inputField.press('Enter');
      sent = true;
    }
    
    // 5. Esperar respuesta
    console.log('5. Esperando respuesta (hasta 30 segundos)...');
    
    // Buscar contenedor de mensajes
    const messageSelectors = [
      '[class*="message"]',
      '.chat-message',
      '.response',
      '.assistant-message',
      '.ai-message',
      '.bot-message'
    ];
    
    let messageContainer: Locator | null = null;
    for (const selector of messageSelectors) {
      const container = page.locator(selector);
      const count = await container.count();
      
      if (count > 0) {
        messageContainer = container;
        console.log(`✅ Contenedor de mensajes encontrado: ${selector}`);
        break;
      }
    }
    
    if (!messageContainer) {
      console.log('⚠️ No se encontró contenedor específico, usando selector genérico');
      messageContainer = page.locator('body');
    }
    
    // Esperar respuesta con polling
    const initialCount = await messageContainer.count();
    let responseFound = false;
    let attempts = 0;
    
    while (!responseFound && attempts < 30) {
      await page.waitForTimeout(1000);
      const currentCount = await messageContainer.count();
      
      if (currentCount > initialCount) {
        responseFound = true;
        console.log(`✅ Respuesta detectada después de ${attempts + 1} segundos`);
      }
      
      attempts++;
      
      if (attempts % 5 === 0) {
        console.log(`⏳ Esperando... ${attempts}s`);
      }
    }
    
    // 6. Verificar resultado
    if (responseFound) {
      const lastMessage = messageContainer.last();
      const responseText = await lastMessage.textContent();
      console.log(`\n📄 Respuesta obtenida (${responseText?.length} caracteres):`);
      console.log(responseText?.substring(0, 300) + '...');
      
      // Tomar screenshot final
      await page.screenshot({ path: 'smoke-test-success.png', fullPage: true });
      console.log('\n✅ PRUEBA EXITOSA');
      expect(responseText).toBeTruthy();
      expect(responseText?.length).toBeGreaterThan(0);
    } else {
      console.log('\n❌ No se recibió respuesta');
      await page.screenshot({ path: 'smoke-test-failed.png', fullPage: true });
      throw new Error('No se recibió respuesta del sistema');
    }
  });
});