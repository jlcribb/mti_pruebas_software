import { test, expect } from '@playwright/test';

test.describe('Diagnóstico Completo de la Aplicación', () => {
  test('Analizar estructura y funcionalidad', async ({ page }) => {
    console.log('\n=== INICIANDO DIAGNÓSTICO ===\n');
    
    // Configurar timeout más largo
    test.setTimeout(60000);
    
    // Navegar a la página
    console.log('1. Navegando a la página...');
    await page.goto('https://genetic-assistant-ai.web.app/', {
      waitUntil: 'domcontentloaded'
    });
    
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'diagnostic-1-loaded.png', fullPage: true });
    console.log('✅ Página cargada');
    
    // Analizar estructura de la página
    console.log('\n2. Analizando estructura de la página...');
    
    const structure = await page.evaluate(() => {
      // Buscar todos los elementos interactivos
      const inputs = Array.from(document.querySelectorAll('input, textarea, [contenteditable="true"]'));
      const buttons = Array.from(document.querySelectorAll('button'));
      const divsWithText = Array.from(document.querySelectorAll('div')).filter(div => 
        div.textContent && div.textContent.trim().length > 0 && div.textContent.trim().length < 100
      );
      
      return {
        inputs: inputs.map(el => ({
          tag: el.tagName,
          type: el.getAttribute('type'),
          placeholder: el.getAttribute('placeholder'),
          class: el.className,
          id: el.id,
          ariaLabel: el.getAttribute('aria-label')
        })),
        buttons: buttons.map(btn => ({
          text: btn.textContent?.trim(),
          class: btn.className,
          type: btn.getAttribute('type'),
          ariaLabel: btn.getAttribute('aria-label')
        })),
        possibleMessageContainers: divsWithText.slice(0, 10).map(div => ({
          class: div.className,
          text: div.textContent?.trim().substring(0, 50)
        }))
      };
    });
    
    console.log('\n📝 INPUTS ENCONTRADOS:');
    structure.inputs.forEach((input, i) => {
      console.log(`  ${i + 1}. Tag: ${input.tag}, Placeholder: "${input.placeholder}", Class: "${input.class}"`);
    });
    
    console.log('\n🔘 BOTONES ENCONTRADOS:');
    structure.buttons.forEach((btn, i) => {
      console.log(`  ${i + 1}. Texto: "${btn.text}", Class: "${btn.class}"`);
    });
    
    console.log('\n💬 POSIBLES CONTENEDORES DE MENSAJES:');
    structure.possibleMessageContainers.forEach((container, i) => {
      console.log(`  ${i + 1}. Class: "${container.class}", Text: "${container.text}"`);
    });
    
    // Intentar enviar un mensaje
    console.log('\n3. Intentando enviar un mensaje de prueba...');
    
    // Encontrar el input
    const inputField = page.locator('input, textarea, [contenteditable="true"]').first();
    await inputField.waitFor({ state: 'visible', timeout: 5000 });
    
    console.log('✅ Input encontrado, escribiendo mensaje...');
    await inputField.click();
    await inputField.fill('¿Qué es la genética?');
    
    // Tomar screenshot antes de enviar
    await page.screenshot({ path: 'diagnostic-2-before-send.png' });
    
    // Buscar botón de enviar
    let sendMethod = 'none';
    const sendButton = page.locator('button').filter({ hasText: /Send|Enviar|→|↵/ }).first();
    
    if (await sendButton.isVisible().catch(() => false)) {
      console.log('🔘 Click en botón Send');
      await sendButton.click();
      sendMethod = 'button';
    } else {
      console.log('⌨️ Usando Enter para enviar');
      await inputField.press('Enter');
      sendMethod = 'enter';
    }
    
    // Tomar screenshot después de enviar
    await page.screenshot({ path: 'diagnostic-3-after-send.png' });
    
    // Esperar respuesta
    console.log('\n4. Esperando respuesta (30 segundos máximo)...');
    
    const initialMessageCount = await page.locator('[class*="message"], .chat-message, .response').count();
    console.log(`📊 Mensajes iniciales: ${initialMessageCount}`);
    
    let responseReceived = false;
    let attempts = 0;
    const maxAttempts = 30;
    
    while (!responseReceived && attempts < maxAttempts) {
      await page.waitForTimeout(1000);
      const currentCount = await page.locator('[class*="message"], .chat-message, .response').count();
      
      if (currentCount > initialMessageCount) {
        responseReceived = true;
        console.log(`✅ Respuesta detectada! (${currentCount} mensajes totales)`);
      }
      
      attempts++;
      if (attempts % 5 === 0) {
        console.log(`⏳ Esperando... ${attempts}s`);
      }
    }
    
    if (responseReceived) {
      // Obtener la respuesta
      const lastMessage = page.locator('[class*="message"], .chat-message, .response').last();
      const responseText = await lastMessage.textContent();
      console.log(`\n📄 RESPUESTA RECIBIDA (${responseText?.length} caracteres):`);
      console.log(responseText?.substring(0, 500));
      
      await page.screenshot({ path: 'diagnostic-4-response.png', fullPage: true });
      console.log('\n✅ Diagnóstico completado exitosamente');
    } else {
      console.log('\n❌ No se recibió respuesta después de 30 segundos');
      await page.screenshot({ path: 'diagnostic-4-no-response.png', fullPage: true });
      
      // Mostrar el contenido de la página para depuración
      const html = await page.content();
      require('fs').writeFileSync('diagnostic-page-content.html', html);
      console.log('📄 HTML guardado en diagnostic-page-content.html');
    }
    
    // Resumen final
    console.log('\n=== RESUMEN DEL DIAGNÓSTICO ===');
    console.log(`✅ Input encontrado: ${structure.inputs.length > 0 ? 'Sí' : 'No'}`);
    console.log(`✅ Botones encontrados: ${structure.buttons.length}`);
    console.log(`✅ Método de envío usado: ${sendMethod}`);
    console.log(`✅ Respuesta recibida: ${responseReceived ? 'Sí' : 'No'}`);
    
    // Recomendaciones
    if (structure.inputs.length > 0) {
      const bestInputSelector = structure.inputs[0].id 
        ? `#${structure.inputs[0].id}`
        : structure.inputs[0].placeholder 
          ? `[placeholder="${structure.inputs[0].placeholder}"]`
          : `input.${structure.inputs[0].class.split(' ')[0]}`;
      console.log(`\n🎯 SELECTOR RECOMENDADO PARA INPUT: "${bestInputSelector}"`);
    }
    
    if (structure.buttons.length > 0) {
      const sendButtonInfo = structure.buttons.find(btn => 
        btn.text?.toLowerCase().includes('send') || 
        btn.text?.toLowerCase().includes('enviar') ||
        btn.ariaLabel?.toLowerCase().includes('send')
      );
      
      if (sendButtonInfo) {
        const selector = sendButtonInfo.text 
          ? `button:has-text("${sendButtonInfo.text}")`
          : sendButtonInfo.ariaLabel 
            ? `[aria-label="${sendButtonInfo.ariaLabel}"]`
            : `button.${sendButtonInfo.class.split(' ')[0]}`;
        console.log(`🎯 SELECTOR RECOMENDADO PARA BOTÓN: "${selector}"`);
      }
    }
  });
});