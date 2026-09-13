import fs from 'fs';
import path from 'path';
import os from 'os';
import { db } from '../db';

export interface StoredFileMetadata {
  id: string;
  empresaId: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  uploadedAt: string;
}

class StorageService {
  private uploadsDir: string;

  constructor() {
    // En AWS Lambda (Netlify Functions), /var/task es solo lectura.
    // La única ubicación escribible es os.tmpdir() = /tmp.
    // Detectamos serverless por LAMBDA_TASK_ROOT, AWS_EXECUTION_ENV, NETLIFY o por el path de cwd.
    const cwd = process.cwd();
    const isServerless = Boolean(
      process.env.LAMBDA_TASK_ROOT ||
      process.env.AWS_EXECUTION_ENV ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.NETLIFY ||
      cwd.startsWith('/var/task') ||
      cwd.startsWith('/var/')
    );

    // SIEMPRE usar os.tmpdir() como base — es lo único escribible en Lambda.
    // En desarrollo local también funciona porque /tmp existe en Linux/macOS.
    this.uploadsDir = isServerless
      ? path.join(os.tmpdir(), 'uploads')
      : path.join(cwd, 'uploads');

    this.ensureDirectoryExists(this.uploadsDir);
  }

  private ensureDirectoryExists(dirPath: string) {
    try {
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
      }
    } catch (err) {
      console.warn(`[StorageService] Could not create directory ${dirPath}:`, err);
      const fallbackDir = path.join(os.tmpdir(), 'uploads');
      if (dirPath !== fallbackDir) {
        this.uploadsDir = fallbackDir;
        try {
          if (!fs.existsSync(fallbackDir)) {
            fs.mkdirSync(fallbackDir, { recursive: true });
          }
        } catch (fallbackErr) {
          console.error(`[StorageService] Could not create fallback directory ${fallbackDir}:`, fallbackErr);
        }
      }
    }
  }

  public async saveBase64Image(
    base64Data: string,
    empresaId: string,
    filenamePrefix: string = 'media',
    mimeType: string = 'image/jpeg'
  ): Promise<StoredFileMetadata> {
    const cleanBase64 = base64Data.replace(/^data:image\/[a-z0-9+]+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');

    const extension = mimeType.includes('png') ? 'png' : mimeType.includes('webp') ? 'webp' : 'jpg';
    const fileId = `file-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const filename = `${filenamePrefix}_${fileId}.${extension}`;

    const tenantDir = path.join(this.uploadsDir, empresaId);
    this.ensureDirectoryExists(tenantDir);

    const filePath = path.join(tenantDir, filename);
    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/api/v1/storage/files/${empresaId}/${filename}`;

    const metadata: StoredFileMetadata = {
      id: fileId,
      empresaId,
      filename,
      originalName: `${filenamePrefix}.${extension}`,
      mimeType,
      sizeBytes: buffer.length,
      url: publicUrl,
      uploadedAt: new Date().toISOString(),
    };

    // Record audit log
    await db.query(
      'INSERT INTO audit_logs (empresa_id, usuario_id, accion, entidad, entidad_id, detalles) VALUES ($1, $2, $3, $4, $5, $6)',
      [empresaId, 'system', 'UPLOAD_FILE', 'storage', fileId, JSON.stringify({ filename, sizeBytes: buffer.length })]
    );

    return metadata;
  }

  public getFilePath(empresaId: string, filename: string): string | null {
    const sanitizedFilename = path.basename(filename);
    const filePath = path.join(this.uploadsDir, empresaId, sanitizedFilename);
    if (fs.existsSync(filePath)) {
      return filePath;
    }
    return null;
  }
}

export const storageService = new StorageService();
