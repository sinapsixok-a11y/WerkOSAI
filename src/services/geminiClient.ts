import { GoogleGenAI } from '@google/genai';

/**
 * Opciones de configuración para GeminiClient.
 */
export interface GeminiClientOptions {
  /**
   * Clave API de Gemini opcional. Si no se provee, se toma de process.env.GEMINI_API_KEY.
   */
  apiKey?: string;
  /**
   * Nombre del modelo a usar. Por defecto 'gemini-2.5-flash'.
   */
  modelName?: string;
  /**
   * Alias de compatibilidad para modelName.
   */
  model?: string;
  /**
   * Temperatura para la generación (0.0 - 2.0). Valor opcional.
   */
  temperature?: number;
  /**
   * Límite máximo de tokens de la respuesta.
   */
  maxOutputTokens?: number;
}

/**
 * Cliente wrapper para la API de Gemini (@google/genai) que incluye:
 *  - Carga automática de la clave API desde GEMINI_API_KEY.
 *  - Configuración flexible del modelo.
 *  - Manejo de errores con mensajes claros.
 *  - Métodos para texto, streaming y chat multi-turno.
 */
export class GeminiClient {
  private ai: GoogleGenAI;
  private modelName: string;
  private temperature?: number;
  private maxOutputTokens?: number;

  constructor(options: GeminiClientOptions = {}) {
    const apiKey = options.apiKey || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY no se encontró en las variables de entorno.');
    }

    this.ai = new GoogleGenAI({ apiKey });
    this.modelName = options.modelName || options.model || 'gemini-2.5-flash';
    this.temperature = options.temperature;
    this.maxOutputTokens = options.maxOutputTokens;
  }

  /**
   * Alias de compatibilidad para generateText.
   */
  async generateContent(prompt: string): Promise<string> {
    return this.generateText(prompt);
  }

  /**
   * Genera texto a partir de un prompt simple.
   */
  async generateText(prompt: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: this.modelName,
        contents: prompt,
        config: this.buildConfig(),
      });
      return response.text ?? '';
    } catch (err: any) {
      console.error('Error generando texto con Gemini:', err);
      throw new Error('Fallo al generar texto con Gemini.');
    }
  }

  /**
   * Genera una respuesta en streaming, invocando `onChunk` por cada fragmento.
   */
  async generateStreaming(
    prompt: string,
    onChunk: (chunk: string) => void,
  ): Promise<void> {
    try {
      const stream = await this.ai.models.generateContentStream({
        model: this.modelName,
        contents: [prompt],
        config: this.buildConfig(),
      });
      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) onChunk(text);
      }
    } catch (err: any) {
      console.error('Error en streaming de Gemini:', err);
      throw new Error('Fallo al generar streaming con Gemini.');
    }
  }

  /**
   * Crea una sesión de chat multi-turno y envía un mensaje inicial.
   * Devuelve el texto de respuesta y el objeto chat para seguir la conversación.
   */
  async startChat(initialMessage: string) {
    try {
      const chat = this.ai.chats.create({ model: this.modelName });
      const response = await chat.sendMessage({ message: initialMessage });
      return {
        text: response.text ?? '',
        chat,
      };
    } catch (err: any) {
      console.error('Error iniciando chat con Gemini:', err);
      throw new Error('Fallo al iniciar chat con Gemini.');
    }
  }

  /**
   * Construye la configuración opcional del modelo.
   */
  private buildConfig() {
    if (this.temperature === undefined && this.maxOutputTokens === undefined) {
      return undefined;
    }
    return {
      temperature: this.temperature,
      maxOutputTokens: this.maxOutputTokens,
    };
  }
}
