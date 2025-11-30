import { describe, expect, it, beforeEach } from 'vitest';
import { enforceAuth } from '../../src/services/auth.service.ts';
import {
  updateUser,
  getUsersByUsername,
  populateSafeUserInfo,
  createUser,
  resetStoredUsers,
} from '../../src/services/user.service.ts';

// enforceAuth isn't tested by current integration tests,
// because existing tests exercise the REST api, and enforceAuth
// is only used in the socket api
describe('enforceAuth', () => {
  it('should return a user and id on good auth', () => {
    const user = enforceAuth({ username: 'user1', password: 'pwd1111' });
    expect(user).toStrictEqual({ _id: expect.any(String), username: 'user1' });
  });

  it('should raise on bad auth', () => {
    expect(() => enforceAuth({ username: 'user1', password: 'no' })).toThrow();
  });
});

// updateUser can't be fully tested by current integration tests; part of its
// contract is that it throws if updateUser is called with an invalid user id,
// but a well-behaved controller won't ever invoke updateUser with an invalid
// user id
describe('updateUser', () => {
  beforeEach(() => {
    resetStoredUsers();
  });

  it('should throw if given an invalid user id', () => {
    expect(() => updateUser('fake', { display: 'Stacey Fakename' })).toThrow();
  });

  it('should not expose passwords in the returned SafeUserInfo', () => {
    const result = updateUser('user1', { display: 'New Display' });
    expect(result).not.toHaveProperty('password');
    expect(result).not.toHaveProperty('_id');
    expect(result).toHaveProperty('username');
    expect(result).toHaveProperty('display');
    expect(result).toHaveProperty('createdAt');
  });
});

describe('getUsersByUsername', () => {
  beforeEach(() => {
    resetStoredUsers();
  });

  it('should not expose passwords in the returned SafeUserInfo array', () => {
    const result = getUsersByUsername(['user1', 'user2']);
    expect(result.length).toBe(2);
    for (const user of result) {
      expect(user).not.toHaveProperty('password');
      expect(user).not.toHaveProperty('_id');
      expect(user).toHaveProperty('username');
      expect(user).toHaveProperty('display');
      expect(user).toHaveProperty('createdAt');
    }
  });
});

describe('populateSafeUserInfo', () => {
  beforeEach(() => {
    resetStoredUsers();
  });

  it('should not expose passwords in the returned SafeUserInfo', () => {
    // First get a user ID by using enforceAuth
    const user = enforceAuth({ username: 'user1', password: 'pwd1111' });
    const result = populateSafeUserInfo(user._id);
    expect(result).not.toHaveProperty('password');
    expect(result).not.toHaveProperty('_id');
    expect(result).toHaveProperty('username');
    expect(result).toHaveProperty('display');
    expect(result).toHaveProperty('createdAt');
  });
});

describe('createUser', () => {
  beforeEach(() => {
    resetStoredUsers();
  });

  it('should not expose passwords in the returned SafeUserInfo', () => {
    const username = `testuser_${Date.now()}`;
    const result = createUser(username, 'testpassword', new Date());
    if ('error' in result) {
      throw new Error('User creation failed');
    }
    expect(result).not.toHaveProperty('password');
    expect(result).not.toHaveProperty('_id');
    expect(result).toHaveProperty('username');
    expect(result).toHaveProperty('display');
    expect(result).toHaveProperty('createdAt');
  });
});
