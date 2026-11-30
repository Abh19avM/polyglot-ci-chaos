import { AuthService } from './authService.js';

describe('AuthService async operations', () => {
  let mockDb;
  let authService;

  beforeEach(() => {
    const storage = new Map();
    mockDb = {
      storage,
      async save(item) {
        // Realistic simulated I/O latency
        await new Promise((resolve) => setTimeout(resolve, 30));
        storage.set(item.id, { ...item, savedAt: Date.now() });
        return storage.get(item.id);
      },
      count() {
        return storage.size;
      }
    };
    authService = new AuthService(mockDb);
  });

  test('should verify valid credentials', async () => {
    const isValid = await authService.verifyCredentials('alice', 'bearer_valid_token_123');
    expect(isValid).toBe(true);
  });

  test('registerBatch should wait for all DB operations before returning', async () => {
    const testUsers = [
      { id: 'usr-1', username: 'carol', email: 'carol@example.com' },
      { id: 'usr-2', username: 'dave', email: 'dave@example.com' }
    ];

    // FAILING TEST:
    // Due to the `.forEach(async ...)` antipattern, `registerBatch` returns
    // immediately with an empty array `[]` before any `db.save` promises finish.
    const saved = await authService.registerBatch(testUsers);

    // This assertion fails because saved is empty:
    expect(saved).toHaveLength(2);
    // This assertion also fails because db.save hasn't completed yet:
    expect(mockDb.count()).toBe(2);
  });
});
