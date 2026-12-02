import type { PublicUser } from "../../domain/user/entity.js";

export interface MessageResponse {
	message: string;
}

export interface LoginResponse extends MessageResponse {
	user: PublicUser;
}
