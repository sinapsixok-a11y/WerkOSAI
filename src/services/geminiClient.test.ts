import { test } from 'node:test';
import assert from 'node:assert';
import { GeminiClient } from './geminiClient';

test('GeminiClient: lanza error si no hay API key disponible', () => {
  const previous = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  assert.throws(
    () => new GeminiClient({}),
    /GEMINI_API_KEY no se encontró en las variables de entorno/
  );

  if (previous) {
    process.env.GEMINI_API_KEY = previous;
  }
});

test('GeminiClient: inicializa con apiKey explicita o de entorno y opciones de modelo', () => {
  const client = new GeminiClient({
    apiKey: 'test-api-key',
    modelName: 'gemini-2.5-flash',
    temperature: 0.7,
  });

  assert.ok(client);
  assert.strictEqual(typeof client.generateText, 'function');
  assert.strictEqual(typeof client.generateContent, 'function');
  assert.strictEqual(typeof client.generateStreaming, 'function');
  assert.strictEqual(typeof client.startChat, 'function');
});

test('GeminiClient: mock de generacion de texto', async () => {
  const client = new GeminiClient({
    apiKey: 'dummy-key',
  });

  // Mockear temporalmente ai.models.generateContent
  (client as any).ai = {
    models: {
      generateContent: async () => ({
        text: 'respuesta mock de prueba',
      }),
    },
  };

  const response = await client.generateText('Hola');
  assert.strictEqual(response, 'respuesta mock de prueba');

  const contentResponse = await client.generateContent('Hola alias');
  assert.strictEqual(contentResponse, 'respuesta mock de prueba');
});
