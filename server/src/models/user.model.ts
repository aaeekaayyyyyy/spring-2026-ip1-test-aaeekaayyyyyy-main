/**
 * Represents a user document in the database.
 * - `display`: A display name
 * - `createdAt`: when this user registered.
 */
export interface UserRecord {
  username: string;
  display: string;
  createdAt: Date;
}
