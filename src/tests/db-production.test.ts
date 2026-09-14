import { test } from 'node:test';
import assert from 'node:assert';
import { DatabaseService } from '../db/index';

test('NODE_ENV=production + No DATABASE_URL debe lanzar error fatal en constructor', () => {
  const originalEnv = process.env.NODE_ENV;
  const originalDbUrl = process.env.DATABASE_URL;
  const originalPgUrl = process.env.POSTGRES_URL;

  try {
    process.env.NODE_ENV = 'production';
    delete process.env.DATABASE_URL;
    delete process.env.POSTGRES_URL;

    assert.throws(() => {
      new DatabaseService();
    }, /FATAL: DATABASE_URL no configurada en entorno de producción/);

  } finally {
    process.env.NODE_ENV = originalEnv;
    if (originalDbUrl) process.env.DATABASE_URL = originalDbUrl;
    if (originalPgUrl) process.env.POSTGRES_URL = originalPgUrl;
  }
});

test('NODE_ENV=production + FALLO DE CONEXION debe lanzar error fatal en init()', async () => {
  const originalEnv = process.env.NODE_ENV;
  const originalDbUrl = process.env.DATABASE_URL;

  try {
    process.env.NODE_ENV = 'production';
    process.env.DATABASE_URL = 'postgresql://fake_user:fake_pass@localhost:9999/fake_db';

    const testDb = new DatabaseService();

    await assert.rejects(
      async () => {
        await testDb.init();
      },
      /FATAL: No se pudo conectar a PostgreSQL en producción/
    );

  } finally {
    process.env.NODE_ENV = originalEnv;
    if (originalDbUrl) process.env.DATABASE_URL = originalDbUrl;
  }
});
