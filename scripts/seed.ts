import { GeminiClient } from '../src/services/geminiClient';

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log('ℹ️ GEMINI_API_KEY no configurada. Omitiendo seed de IA y finalizando normalmente.');
    return;
  }

  const client = new GeminiClient({
    apiKey,
    modelName: 'gemini-2.5-flash',
  });

  try {
    console.log('Seeding demo data with GeminiClient...');
    const response = await client.generateContent('Generate demo seed data for WerkOSAI');
    console.log('Seed response:', response);
  } catch (err) {
    console.error('Seed script failed:', err);
    process.exit(1);
  }
}

main();
