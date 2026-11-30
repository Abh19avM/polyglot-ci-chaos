import express from 'express';
// Case-sensitivity import bug:
// Passes on Windows and macOS (case-insensitive NTFS/APFS).
// Fails silently or throws ERR_MODULE_NOT_FOUND on Linux CI (case-sensitive ext4)
// because the file on disk is strictly named `User.js`, NOT `user.js`!
import { User } from './models/user.js';
import { AuthService } from './authService.js';

const app = express();
app.use(express.json());

const memoryDb = {
  store: new Map(),
  async save(record) {
    await new Promise((resolve) => setTimeout(resolve, 50));
    this.store.set(record.id, record);
    return record;
  },
  async findById(id) {
    return this.store.get(id) || null;
  },
  count() {
    return this.store.size;
  }
};

const authService = new AuthService(memoryDb);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', nodeVersion: process.version });
});

app.post('/api/users/batch', async (req, res) => {
  try {
    const rawUsers = req.body.users || [];
    const userObjects = rawUsers.map(u => new User(u.id, u.username, u.email, u.role));
    const processed = await authService.registerBatch(userObjects);
    res.status(201).json({ count: processed.length, data: processed });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Backend Node service listening on port ${PORT}`);
  });
}

export { app, memoryDb, authService };
