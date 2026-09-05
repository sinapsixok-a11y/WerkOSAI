import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { db } from '../db';
import { UsuarioAuth } from '../types/werkos';

const JWT_SECRET = process.env.JWT_SECRET || 'werkos_saas_jwt_secret_key_2026_prod';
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

      const cleanEmail = email.trim().toLowerCase();
      const usersRes = await db.query(
        'SELECT id, empresa_id, nombre, email, password_hash, rol, cargo, avatar_color, activo FROM usuarios WHERE email = $1',
        [cleanEmail]
      );

      if (usersRes.rows.length === 0) {
        return { success: false, error: 'Credenciales inválidas (Usuario no encontrado)' };
      }

      const userRow = usersRes.rows[0];

      // Password validation
      if (password) {
        const isMatch = await bcrypt.compare(password, userRow.password_hash);
        if (!isMatch) {
          return { success: false, error: 'Credenciales inválidas (Contraseña incorrecta)' };
        }
      }

      // Verify active membership
      const membershipRes = await db.query(
        'SELECT id, rol, estado FROM membresias WHERE usuario_id = $1 AND empresa_id = $2',
        [userRow.id, userRow.empresa_id]
      );

      if (membershipRes.rows.length === 0 || membershipRes.rows[0].estado !== 'active') {
        return { success: false, error: 'Acceso denegado: membresía inactiva o sin permisos' };
      }

      const payload: JwtAuthPayload = {
        userId: userRow.id,
        empresaId: userRow.empresa_id,
        rol: userRow.rol || 'owner',
        email: userRow.email,
        nombre: userRow.nombre,
      };

      const token = this.signToken(payload);

      const userAuth: UsuarioAuth = {
        id: userRow.id,
        empresa_id: userRow.empresa_id,
        empresa_nombre: 'La Casa de las Cortinas',
        nombre: userRow.nombre,
        email: userRow.email,
        rol: userRow.rol || 'owner',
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
        'SELECT id, empresa_id, nombre, pin_hash, rol, activo FROM usuarios WHERE empresa_id = $1 AND pin_hash IS NOT NULL',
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
        return { success: false, error: 'PIN de operario incorrecto' };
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
