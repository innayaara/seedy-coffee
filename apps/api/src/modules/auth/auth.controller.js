import { env } from '../../config/env.js';
import { ok } from '../../utils/response.js';
import * as authService from './auth.service.js';

const baseCookieOptions = {
  httpOnly: true, // tidak bisa dibaca JavaScript di browser
  sameSite: 'lax',
  secure: env.isProduction, // wajib HTTPS di production
  path: '/',
};

export const login = async (req, res) => {
  const { token, user } = await authService.login(req.validated.body);
  res.cookie(env.COOKIE_NAME, token, {
    ...baseCookieOptions,
    maxAge: env.JWT_EXPIRES_HOURS * 60 * 60 * 1000,
  });
  return ok(res, { user });
};

export const logout = (_req, res) => {
  res.clearCookie(env.COOKIE_NAME, baseCookieOptions);
  return ok(res, null);
};

export const me = async (req, res) => {
  const user = await authService.getMe(req.user.id);
  return ok(res, { user });
};
