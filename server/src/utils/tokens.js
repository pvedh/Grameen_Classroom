import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env.js';
export const signAccessToken = (user) => jwt.sign({ sub: user._id.toString(), role: user.role }, env.accessSecret, { expiresIn: env.accessExpires });
export const signRefreshToken = (user) => jwt.sign({ sub: user._id.toString(), tokenId: crypto.randomUUID() }, env.refreshSecret, { expiresIn: env.refreshExpires });
export const verifyAccessToken = (token) => jwt.verify(token, env.accessSecret);
export const verifyRefreshToken = (token) => jwt.verify(token, env.refreshSecret);
export const refreshCookieOptions = { httpOnly: true, sameSite: 'lax', secure: env.cookieSecure, path: '/api/auth' };
