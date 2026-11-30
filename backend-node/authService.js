export class AuthService {
  constructor(database) {
    this.db = database;
  }

  /**
   * Registers a batch of users into the database.
   *
   * SUBTLE ASYNC BUG:
   * Array.prototype.forEach does NOT await promises returned by its callback!
   * The forEach loop initiates all async tasks concurrently but immediately returns undefined,
   * causing this function to return `savedUsers` while it is still empty (or before all DB saves resolve).
   * In tests and production, downstream code runs ahead of unawaited promises!
   */
  async registerBatch(items) {
    const savedUsers = [];

    items.forEach(async (item) => {
      // Unhandled promise execution - not awaited by forEach
      const record = await this.db.save(item);
      savedUsers.push(record);
    });

    // Returns prematurely! The caller receives [] or partial data.
    return savedUsers;
  }

  async verifyCredentials(username, token) {
    if (!username || !token) {
      throw new Error('Missing credentials');
    }
    return token.startsWith('bearer_valid_');
  }
}
