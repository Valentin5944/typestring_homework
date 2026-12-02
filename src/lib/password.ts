import argon2 from "argon2";
import type { PasswordHasher } from "../services/service.types.js";

// фабрика: отримує пепер і повертає об'єкт з двома функціями для паролів
export function createPasswordHasher(pepper: string): PasswordHasher {
	return {
		hash(password) {
			return argon2.hash(password + pepper);
		},
		verify(password, hash) {
			return argon2.verify(hash, password + pepper);
		},
	};
}
