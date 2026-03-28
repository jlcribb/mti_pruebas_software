import { Page, Locator, expect } from '@playwright/test';

export class GeneticAssistantPage {
  readonly page: Page;
  readonly chatInput: Locator;
  readonly sendButton: Locator;
  readonly newChatButton: Locator;
  readonly chatMessages: Locator;
  readonly loadingIndicator: Locator;
  readonly lastResponse: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Selectores más específicos para cada tipo de aplicación
    // Probaremos varios selectores comunes en apps de chat
    this.chatInput = page.locator(
      'input[type="text"], ' +
      'textarea, ' +
      'input:not([type="button"]):not([type="submit"]), ' +
      '[contenteditable="true"]'
    ).first();
    
    // Botón de enviar - múltiples opciones
    this.sendButton = page.locator(
      'button[type="submit"], ' +
      'button:has-text("Send"), ' +
      'button:has-text("Enviar"), ' +
      'button:has-text("→"), ' +
      'button:has-text("↵"), ' +
      'button:has-text("Enviar mensaje"), ' +
      '[aria-label="Send message"], ' +
      '[aria-label="Send"], ' +
      'svg[data-icon="paper-plane"]'
    ).first();
    
    this.newChatButton = page.locator(
      'button:has-text("New Chat"), ' +
      'button:has-text("Nuevo Chat"), ' +
      'button:has-text("Nuevo"), ' +
      'button:has-text("Clear"), ' +
      '[aria-label="New chat"]'
    ).first();
    
    // Contenedor de mensajes - múltiples opciones
    this.chatMessages = page.locator(
      '[class*="message"], ' +
      '[class*="chat"] > div, ' +
      '.message-list > div, ' +
      '.chat-log > div, ' +
      '.conversation > div'
    );
    
    // Indicador de carga - múltiples opciones
    this.loadingIndicator = page.locator(
      '.loading, ' +
      '.typing, ' +
      '.typing-indicator, ' +
      '[class*="loading"], ' +
      '[class*="typing"], ' +
      '.spinner, ' +
      'div:has-text("..."), ' +
      'div:has-text("pensando"), ' +
      'div:has-text("thinking")'
    ).first();
    
    this.lastResponse = this.chatMessages.last();
  }

  async goto() {
    console.log('🔍 Navegando a la página...');
    await this.page.goto('https://genetic-assistant-ai.web.app/', {
      waitUntil: 'domcontentloaded',
      timeout: 30000
    });
    await this.waitForPageLoad();
  }

  async waitForPageLoad() {
    console.log('⏳ Esperando carga de la página...');
    
    // Esperar a que el DOM esté listo
    await this.page.waitForLoadState('domcontentloaded');
    
    // Intentar encontrar el input con reintentos
    let retries = 3;
    let inputFound = false;
    
    while (retries > 0 && !inputFound) {
      try {
        await this.chatInput.waitFor({ state: 'visible', timeout: 5000 });
        inputFound = true;
        console.log('✅ Campo de texto encontrado');
      } catch (error) {
        console.log(`⚠️ Intento ${4 - retries}: Campo de texto no encontrado`);
        retries--;
        if (retries === 0) throw error;
        await this.page.waitForTimeout(2000);
      }
    }
    
    await this.page.waitForTimeout(1000);
  }

  async sendQuery(query: string): Promise<void> {
    console.log(`📝 Enviando consulta: "${query.substring(0, 50)}..."`);
    
    // Asegurarse de que el input esté visible
    await this.chatInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.chatInput.click();
    await this.chatInput.clear();
    await this.chatInput.fill(query);
    
    // Verificar que el texto se ingresó correctamente
    const inputValue = await this.chatInput.inputValue().catch(() => '');
    if (inputValue !== query) {
      console.log('⚠️ Texto no ingresado completamente, reintentando...');
      await this.chatInput.fill(query);
    }
    
    await this.page.waitForTimeout(500);
    
    // Intentar enviar con diferentes métodos
    const sendButtonVisible = await this.sendButton.isVisible().catch(() => false);
    
    if (sendButtonVisible) {
      console.log('🔘 Click en botón Send');
      await this.sendButton.click();
    } else {
      console.log('⌨️ Usando Enter para enviar');
      await this.chatInput.press('Enter');
    }
  }

  async waitForResponse(timeout: number = 30000): Promise<string> {
    console.log('⏳ Esperando respuesta del sistema...');
    
    const startTime = Date.now();
    
    // Obtener el número actual de mensajes
    const initialCount = await this.getResponseCount();
    console.log(`📊 Mensajes iniciales: ${initialCount}`);
    
    // Método 1: Esperar a que el indicador de carga aparezca y desaparezca
    const loadingIndicatorVisible = await this.loadingIndicator.isVisible().catch(() => false);
    
    if (loadingIndicatorVisible) {
      console.log('⏳ Indicador de carga detectado, esperando que desaparezca...');
      await this.loadingIndicator.waitFor({ state: 'hidden', timeout }).catch(() => {
        console.log('⚠️ Indicador de carga no desapareció, continuando...');
      });
    } else {
      console.log('ℹ️ No se detectó indicador de carga');
    }
    
    // Método 2: Esperar a que aparezca un nuevo mensaje con polling manual
    let newMessageFound = false;
    let attempts = 0;
    const maxAttempts = timeout / 1000; // Número de segundos
    
    while (!newMessageFound && attempts < maxAttempts) {
      const currentCount = await this.getResponseCount();
      
      if (currentCount > initialCount) {
        newMessageFound = true;
        console.log(`✅ Nuevo mensaje detectado (total: ${currentCount})`);
        break;
      }
      
      attempts++;
      await this.page.waitForTimeout(1000);
      
      // Log cada 5 segundos
      if (attempts % 5 === 0) {
        console.log(`⏳ Esperando respuesta... ${attempts}s`);
      }
      
      // Timeout explícito
      if (Date.now() - startTime > timeout) {
        throw new Error(`Timeout: No se recibió respuesta después de ${timeout/1000} segundos`);
      }
    }
    
    if (!newMessageFound) {
      throw new Error(`No se detectó nueva respuesta. Mensajes iniciales: ${initialCount}, Actual: ${await this.getResponseCount()}`);
    }
    
    // Esperar un momento para que el mensaje se renderice completamente
    await this.page.waitForTimeout(1000);
    
    const responseText = await this.getLastResponseText();
    console.log(`✅ Respuesta recibida (${responseText.length} caracteres)`);
    
    return responseText;
  }

  async getLastResponseText(): Promise<string> {
    const lastMessage = this.chatMessages.last();
    
    // Esperar a que el mensaje tenga contenido
    await lastMessage.waitFor({ state: 'visible', timeout: 5000 });
    
    const text = await lastMessage.textContent();
    return text?.trim() || '';
  }

  async getResponseCount(): Promise<number> {
    try {
      // Asegurarse de que el selector existe
      const count = await this.chatMessages.count();
      return count;
    } catch (error) {
      console.log('⚠️ Error obteniendo count de mensajes');
      return 0;
    }
  }

  async getAllResponses(): Promise<string[]> {
    const messages = await this.chatMessages.allTextContents();
    return messages.filter(msg => msg && msg.trim().length > 0);
  }

  async startNewChat(): Promise<void> {
    console.log('🔄 Iniciando nuevo chat...');
    
    const newChatVisible = await this.newChatButton.isVisible().catch(() => false);
    
    if (newChatVisible) {
      await this.newChatButton.click();
      await this.page.waitForTimeout(1000);
      console.log('✅ Nuevo chat iniciado');
    } else {
      console.log('ℹ️ Botón "New Chat" no encontrado, recargando página...');
      await this.page.reload({ waitUntil: 'domcontentloaded' });
      await this.waitForPageLoad();
    }
  }

  async clearChat(): Promise<void> {
    console.log('🧹 Limpiando chat...');
    await this.startNewChat();
  }
}