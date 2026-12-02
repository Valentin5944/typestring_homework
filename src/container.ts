import type { Config } from "./config.js";
import { createPasswordHasher } from "./lib/password.js";
import { createTokenService } from "./lib/tokens.js";
import { createDb } from "./prisma/db.js";
import { createPostRepository } from "./repositories/post.js";
import { createRefreshSessionRepository } from "./repositories/refreshSession.js";
import { createUserRepository } from "./repositories/user.js";
import { createAuthService } from "./services/auth.js";
import { createPostService } from "./services/post.js";
import { createAuthHandler } from "./transport/handlers/auth.js";
import { createPostHandler } from "./transport/handlers/post.js";
import { createRequireAuth } from "./transport/middlewares/auth.js";

export function createContainer(config: Config) {
	const db = createDb(config.databaseUrl);
	const tokens = createTokenService(config.jwt);

	const users = createUserRepository(db);
	const posts = createPostRepository(db);
	const sessions = createRefreshSessionRepository(db);

	const authService = createAuthService({
		users,
		sessions,
		passwords: createPasswordHasher(config.passwordPepper),
		tokens,
		refreshTokenTime: config.jwt.refreshTokenTime,
	});
	const postService = createPostService(posts, users);

	return {
		authHandler: createAuthHandler(authService),
		postHandler: createPostHandler(postService),
		requireAuth: createRequireAuth(tokens),
	};
}

export type Container = ReturnType<typeof createContainer>;
