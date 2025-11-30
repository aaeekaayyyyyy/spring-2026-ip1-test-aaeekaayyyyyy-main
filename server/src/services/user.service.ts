import { type SafeUserInfo, type UserUpdateRequest } from '@gamenite/shared';
import { randomUUID } from 'node:crypto';
import type { UserRecord } from '../models/user.model.ts';
import { getUserByUsername, createOrUpdateAuth, resetStoredAuth } from './auth.service.ts';

const disallowedUsernames = new Set(['login', 'signup', 'list']);

let storedUsers: { [_id: string]: UserRecord } = {};

/**
 * Retrieves a single user from the database.
 *
 * @param _id - Valid user id.
 * @returns the found user object (without the password).
 */
export function populateSafeUserInfo(_id: string): SafeUserInfo {
  const record = storedUsers[_id];
  return {
    username: record.username,
    display: record.display,
    createdAt: record.createdAt,
  };
}

/**
 * Create and store a new user
 *
 * @param newUser - The user object to be saved, containing user details like username, password, etc.
 * @returns Resolves with the saved user object (without the password) or an error message.
 */
export function createUser(
  username: string,
  password: string,
  createdAt: Date,
): SafeUserInfo | { error: string } {
  if (getUserByUsername(username)) {
    return { error: 'User already exists' };
  }
  if (disallowedUsernames.has(username)) {
    return { error: 'That is not a permitted username' };
  }
  const id = randomUUID().toString();
  const user: UserRecord = {
    username,
    createdAt,
    display: username,
  };
  storedUsers[id] = user;
  createOrUpdateAuth(username, id, password);
  return {
    username,
    createdAt,
    display: username,
  };
}

/**
 * Retrieves a list of usernames from the database
 *
 * @param usernames - A list of usernames
 * @returns the SafeUserInfo objects corresponding to those users
 * @throws if any of the usernames are not valid
 */
export function getUsersByUsername(usernames: string[]): SafeUserInfo[] {
  return usernames.map(username => {
    const user = getUserByUsername(username);
    if (user === null) {
      throw new Error(`No user ${username}`);
    }
    return populateSafeUserInfo(user._id);
  });
}

/**
 * Updates user information in the database
 *
 * @param username - A valid username for the user to update
 * @param updates - An object that defines the fields to be updated and their new values
 * @returns the updated user object (without the password)
 * @throws if the username does not exist in the database
 */
export function updateUser(
  username: string,
  { display, password }: UserUpdateRequest,
): SafeUserInfo {
  const user = getUserByUsername(username);
  if (!user) {
    throw new Error(`No user ${username}`);
  }
  const id = user._id;
  const record = storedUsers[id];
  const newUser = { ...record };
  if (display !== undefined) newUser.display = display;
  storedUsers[id] = newUser;
  // Update password in auth record if provided
  if (password !== undefined) {
    createOrUpdateAuth(username, id, password);
  }
  return populateSafeUserInfo(id);
}

/** Reset stored users with example data */
export function resetStoredUsers() {
  storedUsers = {};
  resetStoredAuth();
  createUser('user0', 'pwd0000', new Date());
  createUser('user1', 'pwd1111', new Date());
  createUser('user2', 'pwd2222', new Date());
  createUser('user3', 'pwd3333', new Date());

  updateUser('user0', { display: 'The Knight Of Games' });
  updateUser('user1', { display: 'Yāo' });
  updateUser('user2', { display: 'Sénior Dos' });
  updateUser('user3', { display: 'Frau Drei' });
}
