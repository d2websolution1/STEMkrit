import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized, token missing' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'stemkrit_super_secret_jwt_key_2026');
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export function adminOnly(req, res, next) {
  if (req.user && ['admin', 'branch_admin', 'hr_manager', 'accountant'].includes(req.user.role)) {
    return next();
  }
  return res.status(403).json({ message: 'Admin access required' });
}

export function teacherOrAdmin(req, res, next) {
  if (
    req.user &&
    ['admin', 'branch_admin', 'hr_manager', 'accountant', 'teacher', 'instructor'].includes(req.user.role)
  ) {
    return next();
  }
  return res.status(403).json({ message: 'Teacher or Admin access required' });
}
