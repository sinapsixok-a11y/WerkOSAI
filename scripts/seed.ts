import { GeminiClient } from '../src/services/geminiClient';

async function main() {
  const client = new GeminiClient({
    apiKey: process.env.GEMINI_API_KEY || '',
    model: 'gemini-1.5-flash',
  });

  try {
    console.log('Seeding demo data with GeminiClient...');
    // Example: generate a simple prompt for seeding
    const response = await client.generateContent('Generate demo seed data for WerkOSAI');
    console.log('Seed response:', response);
  } catch (err) {
    console.error('Seed script failed:', err);
    process.exit(1);
  }
}

main();
