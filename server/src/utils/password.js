import bcrypt from 'bcrypt';
import { AUTH } from '../config/constants.js';

export function hashPassword(password) {
  return bcrypt.hash(password, AUTH.BCRYPT_COST);
}

export function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}
