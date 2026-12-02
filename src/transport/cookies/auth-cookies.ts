import type { CookieOptions, Request, Response } from "express";
import { config } from "../../config.js";
import type { AuthTokens } from "../../services/service.types.js";
import { AUTH_COOKIE } from "../../shared/constants/auth.js";

const baseOptions: CookieOptions = {
	httpOnly: true,
	sameSite: "lax",
	secure: config.isProduction,
};

export function setAuthCookies(res: Response, tokens: AuthTokens): void {
	res.cookie(AUTH_COOKIE.ACCESS, tokens.accessToken, {
		...baseOptions,
		maxAge: config.jwt.accessTokenTime,
	});
	res.cookie(AUTH_COOKIE.REFRESH, tokens.refreshToken, {
		...baseOptions,
		maxAge: config.jwt.refreshTokenTime,
	});
}

export function clearAuthCookies(res: Response): void {
	res.clearCookie(AUTH_COOKIE.ACCESS, baseOptions);
	res.clearCookie(AUTH_COOKIE.REFRESH, baseOptions);
}

export function readAccessToken(req: Request): string | undefined {
	return req.cookies?.[AUTH_COOKIE.ACCESS];
}

export function readRefreshToken(req: Request): string | undefined {
	return req.cookies?.[AUTH_COOKIE.REFRESH];
}
