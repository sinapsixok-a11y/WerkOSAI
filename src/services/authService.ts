import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db } from '../db';
import { UsuarioAuth } from '../types/werkos';

// Require explicit JWT_SECRET in production mode to prevent insecure fallbacks
const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('[SECURITY FATAL] JWT_SECRET environment variable is missing in production!');
    }
    return 'werkos_saas_jwt_secret_key_2026_dev_fallback';
  }
  return secret;
};

const JWT_SECRET = getJwtSecret();
const JWT_EXPIRES_IN = '24h';

export interface JwtAuthPayload {
  userId: string;
  empresaId: string;
  rol: string;
  email: string;
  nombre: string;
}

export interface AuthResult {
  success: boolean;
  token?: string;
  user?: UsuarioAuth;
  operario?: any;
  empresaId?: string;
  error?: string;
}

class AuthService {
  public signToken(payload: JwtAuthPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  }

  public verifyToken(token: string): JwtAuthPayload | null {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as JwtAuthPayload;
      return decoded;
    } catch (err) {
      return null;
    }
  }

  public async loginWithEmail(email: string, password?: string): Promise<AuthResult> {
    try {
      if (!email) {
        return { success: false, error: 'Email requerido' };
      }

      // Mandatory password check to prevent unauthenticated access bypass
      if (!password || typeof password !== 'string' || password.trim().length === 0) {
        return { success: false, error: 'Credenciales inválidas (Contraseña requerida)' };
      }

      const cleanEmail = email.trim().toLowerCase();
      const usersRes = await db.query(
        'SELECT id, empresa_id, nombre, email, password_hash, rol, cargo, avatar_color, activo FROM usuarios WHERE email = $1',
        [cleanEmail]
      );

      if (usersRes.rows.length === 0) {
        return { success: false, error: 'Credenciales inválidas (Usuario no encontrado)' };
      }

      const userRow = usersRes.rows[0];

      // Explicit check for active user status
      if (!userRow.activo) {
        return { success: false, error: 'Acceso denegado: Usuario inactivo' };
      }

      // Always execute bcrypt comparison against hashed password
      const isMatch = await bcrypt.compare(password, userRow.password_hash);
      if (!isMatch) {
        return { success: false, error: 'Credenciales inválidas (Contraseña incorrecta)' };
      }

      // Verify active membership for tenant and resolve role from membership (single source of truth)
      const membershipRes = await db.query(
        'SELECT id, rol, estado FROM membresias WHERE usuario_id = $1 AND empresa_id = $2',
        [userRow.id, userRow.empresa_id]
      );

      if (membershipRes.rows.length === 0 || membershipRes.rows[0].estado !== 'active') {
        return { success: false, error: 'Acceso denegado: Membresía inactiva o sin permisos en la empresa' };
      }

      const activeRole = membershipRes.rows[0].rol || userRow.rol || 'owner';

      const payload: JwtAuthPayload = {
        userId: userRow.id,
        empresaId: userRow.empresa_id,
        rol: activeRole,
        email: userRow.email,
        nombre: userRow.nombre,
      };

      const token = this.signToken(payload);

      // Record active session
      const sessionId = `ses-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const tokenHash = await bcrypt.hash(token.slice(-10), 5);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

      await db.query(
        'INSERT INTO sesiones (id, usuario_id, empresa_id, token_hash, expires_at) VALUES ($1, $2, $3, $4, $5)',
        [sessionId, userRow.id, userRow.empresa_id, tokenHash, expiresAt]
      );

      const userAuth: UsuarioAuth = {
        id: userRow.id,
        empresa_id: userRow.empresa_id,
        empresa_nombre: 'La Casa de las Cortinas',
        nombre: userRow.nombre,
        email: userRow.email,
        rol: activeRole as any,
        avatar_color: userRow.avatar_color || '#3b82f6',
        cargo: userRow.cargo || 'Administrador',
        ultimo_login: new Date().toISOString(),
      };

      return {
        success: true,
        token,
        user: userAuth,
      };
    } catch (err: any) {
      console.error('Error en AuthService.loginWithEmail:', err);
      return { success: false, error: 'Error interno de autenticación: ' + err.message };
    }
  }

  public async loginWithPin(pinCode: string, targetEmpresaId: string = 'emp-001'): Promise<AuthResult> {
    try {
      if (!pinCode) {
        return { success: false, error: 'PIN requerido' };
      }

      const usersRes = await db.query(
        'SELECT id, empresa_id, nombre, email, pin_hash, rol, activo FROM usuarios WHERE empresa_id = $1 AND pin_hash IS NOT NULL AND activo = TRUE',
        [targetEmpresaId]
      );

      let matchedUser: any = null;

      for (const u of usersRes.rows) {
        if (u.pin_hash) {
          const match = await bcrypt.compare(pinCode, u.pin_hash);
          if (match) {
            matchedUser = u;
            break;
          }
        }
      }

      if (!matchedUser) {
        return { success: false, error: 'PIN de operario incorrecto o usuario inactivo' };
      }

      const payload: JwtAuthPayload = {
        userId: matchedUser.id,
        empresaId: matchedUser.empresa_id,
        rol: matchedUser.rol || 'admin',
        email: matchedUser.email || `${matchedUser.id}@werkos.local`,
        nombre: matchedUser.nombre,
      };

      const token = this.signToken(payload);

      return {
        success: true,
        token,
        empresaId: matchedUser.empresa_id,
        operario: {
          id: matchedUser.id,
          empresa_id: matchedUser.empresa_id,
          nombre: matchedUser.nombre,
          rol: matchedUser.rol || 'admin',
          activo: true,
        },
      };
    } catch (err: any) {
      console.error('Error en AuthService.loginWithPin:', err);
      return { success: false, error: 'Error procesando PIN de operario: ' + err.message };
    }
  }
}

export const authService = new AuthService();
