export class User {
  constructor(id, username, email, role = 'viewer') {
    this.id = id;
    this.username = username;
    this.email = email;
    this.role = role;
    this.createdAt = new Date();
  }

  hasAdminAccess() {
    return this.role === 'admin';
  }
}
