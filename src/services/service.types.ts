import type { Post } from "../domain/post/entity.js";
import type { PublicUser } from "../domain/user/entity.js";
import type {
	CreatePostRequest,
	LoginRequest,
	RegisterRequest,
} from "../transport/dto/requests.js";
import type { UserRepository } from "../domain/user/repositories.js";
import type { RefreshSessionRepository } from "../domain/refreshSession/repositories.js";

export interface PostService {
	getAll(category?: string, take?: string): Promise<Post[]>;
	getById(id: string): Promise<Post | null>;
	createPost(newPost: CreatePostRequest): Promise<Post>;
	getByAuthorId(authorId: number): Promise<Post[]>;
}

export interface AuthService {
	register(data: RegisterRequest): Promise<PublicUser>;
	login(data: LoginRequest): Promise<LoginResult>;
	refresh(refreshToken: string): Promise<AuthTokens>;
	me(userId: number): Promise<PublicUser>;
	logout(refreshToken?: string): Promise<void>;
}

export interface PasswordHasher {
	hash(password: string): Promise<string>;
	verify(password: string, hash: string): Promise<boolean>;
}

export interface TokenService {
	signAccess(userId: number): string;
	signRefresh(userId: number): string;
	verifyAccess(token: string): number;
	verifyRefresh(token: string): number;
	hash(token: string): string;
}
export interface AuthServiceDeps {
	users: UserRepository;
	sessions: RefreshSessionRepository;
	passwords: PasswordHasher;
	tokens: TokenService;
	refreshTokenTime: number;
}

export interface AuthTokens {
	accessToken: string;
	refreshToken: string;
}
export interface LoginResult extends AuthTokens {
	user: PublicUser;
}
