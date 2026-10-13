import { GeminiClient } from '../services/geminiClient';
import { GoogleGenAI } from '@google/genai';
import { jest } from '@jest/globals';

jest.mock('@google/genai', () => {
    const mockGenerateContent = jest.fn().mockResolvedValue({
      response: {
        candidates: [{
          content: {
            parts: [{ text: 'mock response' }]
          }
        }]
      }
    } as any),
  const MockGoogleGenAI = jest.fn().mockImplementation(() => ({
    models: {
      generateContent: mockGenerateContent,
      generateContentStream: jest.fn()
    }
  }));
  return { GoogleGenAI: MockGoogleGenAI };
});

describe('GeminiClient', () => {
  it('should generate content with given prompt', async () => {
process.env.GEMINI_API_KEY = 'test-key';
    const client = new GeminiClient({});
    const result = await client.generateText('Hello');
    expect(result).toBe('mock response');
    const MockedGoogleGenAI = require('@google/genai').GoogleGenAI;
    expect(MockedGoogleGenAI).toHaveBeenCalled();
  });
});
