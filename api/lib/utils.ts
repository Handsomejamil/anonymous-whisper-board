import crypto from 'crypto';
import type { IncomingMessage } from 'http';

export function getIpHash(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = typeof forwarded === 'string' 
    ? forwarded.split(',')[0] 
    : req.socket.remoteAddress || '127.0.0.1';

  // Salt the IP hash for privacy
  const salt = process.env.IP_SALT || 'anonymous-default-salt';
  return crypto.createHash('sha256').update(ip + salt).digest('hex');
}
