import { type UserAuth } from '@gamenite/shared';
import { type UserWithId } from '../types.ts';
import type { AuthRecord } from '../models/auth.model.ts';

let storedAuths: { [username: string]: AuthRecord } = {};

/**
 * Creates or updates an auth record for a username
 *
 * @param username - The username
 * @param userId - The user ID associated with this username
 * @param password - The password for this user
 */
export function createOrUpdateAuth(username: string, userId: string, password: string): void {
  storedAuths[username] = {
    user: userId,
    password,
  };
}

/**
 * Retrieves a single user from the database by username.
 *
 * @param username - The username of the user to find
 * @returns the found user object (without the password) or null
 */
export function getUserByUsername(username: string): UserWithId | null {
  const authRecord = storedAuths[username];
  if (!authRecord) {
    return null;
  }
  return { _id: authRecord.user, username };
}

/**
 * Takes a username and password, and either returns the corresponding user object
 * (without the password) or null if the username/password combination does not
 * match stored values.
 *
 * @param auth - A user's authentication information (username and password)
 * @returns the corresponding user object (without the password) or null.
 */
export function checkAuth({ username, password }: UserAuth): UserWithId | null {
  const authRecord = storedAuths[username];
  if (!authRecord) {
    return null;
  }
  if (authRecord.password === password) {
    return { _id: authRecord.user, username };
  } else {
    return null;
  }
}

/**
 * Takes a username and password, and returns the corresponding user
 * (without the password) or an error if the username/password combination
 * doesn't match stored values.
 *
 * @param auth - A user's authentication information (username and password)
 * @returns the corresponding user object (without the password)
 * @throws if the auth information is incorrect
 */
export function enforceAuth(auth: UserAuth): UserWithId {
  const user = checkAuth(auth);
  if (!user) throw new Error('Invalid auth');
  return user;
}

export function resetStoredAuth() {
  storedAuths = {};
}
