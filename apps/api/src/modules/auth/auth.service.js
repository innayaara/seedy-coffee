import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import * as authRepository from './auth.repository.js';

const INVALID_CREDENTIALS = 'Email atau password salah';

// Hash tiruan agar waktu respons tetap mirip walau email tidak terdaftar
let dummyHash;
const getDummyHash = () => (dummyHash ??= bcrypt.hashSync(crypto.randomUUID(), 10));

const toPublicUser = (user) => ({ id: user.id, name: user.name, role: user.role });

export async function login({ email, password }) {
  const user = await authRepository.findByEmail(email);
  const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? getDummyHash());

  if (!user || !user.isActive || !passwordMatches) {
    throw AppError.unauthorized(INVALID_CREDENTIALS);
  }

  await authRepository.touchLastLogin(user.id);

  const token = jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: String(user.id),
    expiresIn: `${env.JWT_EXPIRES_HOURS}h`,
  });

  return { token, user: toPublicUser(user) };
}

export async function getMe(userId) {
  const user = await authRepository.findById(userId);
  if (!user || !user.isActive)
    throw AppError.unauthorized('Sesi tidak valid, silakan login kembali');
  return toPublicUser(user);
}
