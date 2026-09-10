import { Request, Response, NextFunction } from 'express';
import { authService, JwtAuthPayload } from '../services/authService';

export interface AuthenticatedRequest extends Request {
  user?: JwtAuthPayload;
  empresaId?: string;
}

export const requireAuth = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const clientEmpresaHeader = req.headers['x-empresa-id'] as string;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Acceso no autorizado: Token Bearer requerido',
    });
  }

  const token = authHeader.substring(7);
  const payload = authService.verifyToken(token);

  if (!payload) {
    return res.status(401).json({
      success: false,
      error: 'Sesión expirada o token JWT inválido',
    });
  }

  // Server-side tenant resolution: The authenticated user's token determines the enterprise ID
  const authenticatedTenant = payload.empresaId;

  // Cross-tenant verification check: Block spoofing if X-Empresa-ID header does not match JWT
  if (clientEmpresaHeader && clientEmpresaHeader !== authenticatedTenant && payload.rol !== 'superadmin') {
    console.warn(`[Security Alert] Intento de suplantación de tenant bloqueado. Usuario: ${payload.userId} | Token Tenant: ${authenticatedTenant} | Header intentado: ${clientEmpresaHeader}`);
    return res.status(403).json({
      success: false,
      error: 'Acceso denegado: No tiene permisos para operar sobre la empresa especificada',
    });
  }

  req.user = payload;
  req.empresaId = authenticatedTenant;
  next();
};
