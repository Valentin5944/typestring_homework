import type { AuthService, AuthServiceDeps } from "./service.types.js";

const normalizeEmail = (email: string): string => email.trim().toLowerCase();

export function createAuthService({
	users,
	sessions,
	passwords,
	tokens,
	refreshTokenTime,
}: AuthServiceDeps): AuthService {
	return {
		async register(data) {
			const email = normalizeEmail(data.email);
			if (await users.findByEmail(email)) {
				throw new Error("EMAIL_ALREADY_EXISTS");
			}
			const password = await passwords.hash(data.password);
			const user = await users.create({ email, password });
			return { id: user.id, email: user.email };
		},

		async login(data) {
			const user = await users.findByEmail(normalizeEmail(data.email));
			if (
				!user ||
				!(await passwords.verify(data.password, user.password))
			) {
				throw new Error("INVALID_CREDENTIALS");
			}
			const refreshToken = tokens.signRefresh(user.id);
			await sessions.create({
				userId: user.id,
				tokenHash: tokens.hash(refreshToken),
				expiresAt: new Date(Date.now() + refreshTokenTime),
			});
			return {
				user: { id: user.id, email: user.email },
				accessToken: tokens.signAccess(user.id),
				refreshToken,
			};
		},

		async refresh(refreshToken) {
			const userId = tokens.verifyRefresh(refreshToken);
			const oldTokenHash = tokens.hash(refreshToken);
			if (!(await sessions.findByHash(oldTokenHash))) {
				throw new Error("INVALID_REFRESH_TOKEN");
			}
			const user = await users.findById(userId);
			if (!user) {
				throw new Error("INVALID_REFRESH_TOKEN");
			}
			await sessions.deleteByHash(oldTokenHash);
			const newRefreshToken = tokens.signRefresh(user.id);
			await sessions.create({
				userId: user.id,
				tokenHash: tokens.hash(newRefreshToken),
				expiresAt: new Date(Date.now() + refreshTokenTime),
			});
			return {
				accessToken: tokens.signAccess(user.id),
				refreshToken: newRefreshToken,
			};
		},

		async me(userId) {
			const user = await users.findById(userId);
			if (!user) {
				throw new Error("UNAUTHORIZED");
			}
			return { id: user.id, email: user.email };
		},

		async logout(refreshToken) {
			if (!refreshToken) {
				return;
			}
			await sessions.deleteByHash(tokens.hash(refreshToken));
		},
	};
}
