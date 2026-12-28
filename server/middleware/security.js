import ActivityLog from '../models/ActivityLog.js';

const hits = new Map();

export function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
}

export function rateLimiter({ windowMs = 60_000, max = 300 } = {}) {
  return (req, res, next) => {
    const key = req.ip || req.headers['x-forwarded-for'] || 'local';
    const now = Date.now();
    const record = hits.get(key);
    if (!record || now - record.start > windowMs) {
      hits.set(key, { start: now, count: 1 });
      return next();
    }
    record.count += 1;
    if (record.count > max) {
      return res.status(429).json({ message: 'Too many requests, please slow down.' });
    }
    next();
  };
}

export async function logActivity(req, action, resource, details = '') {
  try {
    await ActivityLog.create({
      actor: req.user?._id,
      actorName: req.user?.name || 'Admin',
      actorRole: req.user?.role || 'admin',
      action,
      resource,
      details,
    });
  } catch {
    // non-blocking audit log
  }
}
