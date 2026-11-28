import crypto from 'crypto';
import type { IncomingMessage } from 'http';

export function getIpHash(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = typeof forwarded === 'string' 
    ? forwarded.split(',')[0] 
    : req.socket.remoteAddress || '127.0.0.1';

  const salt = process.env.IP_SALT;
  
  if (!salt && process.env.NODE_ENV === 'production') {
    throw new Error('IP_SALT environment variable is missing. Security risk!');
  }

  // Fallback ONLY for local development
  const finalSalt = salt || 'dev-only-unsafe-salt';
  
  return crypto.createHash('sha256').update(ip + finalSalt).digest('hex');
}
