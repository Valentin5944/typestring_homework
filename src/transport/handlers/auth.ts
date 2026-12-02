import type { RequestHandler } from "express";
import type { AuthService } from "../../services/service.types.js";
import type { PublicUser } from "../../domain/user/entity.js";
import {
	clearAuthCookies,
	readRefreshToken,
	setAuthCookies,
} from "../cookies/auth-cookies.js";
import type { ErrorResponse, NoParams } from "../dto/common.js";
import type { LoginRequest, RegisterRequest } from "../dto/requests.js";
import type { LoginResponse, MessageResponse } from "../dto/responses.js";

export interface AuthHandler {
	handleRegister: RequestHandler<
		NoParams,
		PublicUser | ErrorResponse,
		RegisterRequest
	>;
	handleLogin: RequestHandler<
		NoParams,
		LoginResponse | ErrorResponse,
		LoginRequest
	>;
	handleRefresh: RequestHandler<NoParams, MessageResponse | ErrorResponse>;
	handleLogout: RequestHandler<NoParams, MessageResponse | ErrorResponse>;
	handleGetMe: RequestHandler<NoParams, PublicUser | ErrorResponse>;
}

export function createAuthHandler(authService: AuthService): AuthHandler {
	return {
		async handleRegister(req, res) {
			try {
				const user = await authService.register(req.body);
				res.status(201).json(user);
			} catch (error) {
				if (
					error instanceof Error &&
					error.message === "EMAIL_ALREADY_EXISTS"
				) {
					res.status(409).json({
						error: "User with this email already exists",
					});
					return;
				}
				console.error(error);
				res.status(500).json({ error: "Internal server error" });
			}
		},
		async handleLogin(req, res) {
			try {
				const { user, accessToken, refreshToken } =
					await authService.login(req.body);
				setAuthCookies(res, { accessToken, refreshToken });
				res.status(200).json({
					message: "Logged in successfully",
					user,
				});
			} catch (error) {
				if (
					error instanceof Error &&
					error.message === "INVALID_CREDENTIALS"
				) {
					res.status(401).json({
						error: "Invalid email or password",
					});
					return;
				}
				console.error(error);
				res.status(500).json({ error: "Internal server error" });
			}
		},
		async handleRefresh(req, res) {
			const token = readRefreshToken(req);
			if (!token) {
				res.status(401).json({ error: "Refresh token not provided" });
				return;
			}
			try {
				const tokens = await authService.refresh(token);
				setAuthCookies(res, tokens);
				res.status(200).json({ message: "refreshed" });
			} catch (error) {
				if (
					error instanceof Error &&
					error.message === "INVALID_REFRESH_TOKEN"
				) {
					res.status(401).json({
						error: "Refresh token invalid or already used",
					});
					return;
				}
				console.error(error);
				res.status(500).json({ error: "Internal server error" });
			}
		},

		async handleLogout(req, res) {
			try {
				await authService.logout(readRefreshToken(req));
				clearAuthCookies(res);
				res.status(200).json({ message: "Logged out" });
			} catch (error) {
				console.error(error);
				res.status(500).json({ error: "Internal server error" });
			}
		},

		async handleGetMe(_req, res) {
			const userId = res.locals.userId;
			if (userId === undefined) {
				res.status(401).json({ error: "Unauthorized" });
				return;
			}
			try {
				res.status(200).json(await authService.me(userId));
			} catch (error) {
				if (
					error instanceof Error &&
					error.message === "UNAUTHORIZED"
				) {
					res.status(401).json({ error: "Unauthorized" });
					return;
				}
				console.error(error);
				res.status(500).json({ error: "Internal server error" });
			}
		},
	};
}
