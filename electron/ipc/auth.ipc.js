const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { createHandler } = require('./index');

function registerHandlers(ipcMain, services) {
  const { database } = services;

  // Login with username/password
  ipcMain.handle('auth:login', createHandler(async (credentials) => {
    const { username, password } = credentials;

    // Get user from database
    const user = database.get(
      'SELECT * FROM users WHERE username = ? AND is_active = 1',
      [username]
    );

    if (!user) {
      throw new Error('Invalid username or password');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      throw new Error('Invalid username or password');
    }

    // Update last login
    database.run(
      'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
      [user.id]
    );

    // Create session
    const sessionToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000); // 8 hours

    database.run(
      'INSERT INTO sessions (user_id, session_token, expires_at) VALUES (?, ?, ?)',
      [user.id, sessionToken, expiresAt.toISOString()]
    );

    // Remove password from response
    const { password_hash, ...userResponse } = user;

    return {
      user: userResponse,
      sessionToken,
      expiresAt
    };
  }));

  // Logout
  ipcMain.handle('auth:logout', createHandler(async () => {
    // In a real app, you'd invalidate the session token
    // For now, we'll just return success
    return { success: true };
  }));

  // Get current user
  ipcMain.handle('auth:getCurrentUser', createHandler(async () => {
    // This would typically validate the session token
    // For now, return a placeholder
    return null;
  }));

  // Create user
  ipcMain.handle('auth:createUser', createHandler(async (userData) => {
    const { username, password, full_name, email, phone, role, pin } = userData;

    // Check if username already exists
    const existingUser = database.get('SELECT id FROM users WHERE username = ?', [username]);
    if (existingUser) {
      throw new Error('Username already exists');
    }

    // Hash password
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Hash PIN if provided
    let pin_hash = null;
    if (pin) {
      pin_hash = await bcrypt.hash(pin, saltRounds);
    }

    // Insert user
    const result = database.run(
      `INSERT INTO users (username, password_hash, full_name, email, phone, role, pin)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [username, password_hash, full_name, email, phone, role, pin_hash]
    );

    return {
      id: result.lastInsertRowid,
      username,
      full_name,
      email,
      phone,
      role,
      is_active: 1
    };
  }));

  // Update user
  ipcMain.handle('auth:updateUser', createHandler(async (userId, userData) => {
    const { full_name, email, phone, role, is_active } = userData;

    database.run(
      `UPDATE users
       SET full_name = ?, email = ?, phone = ?, role = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [full_name, email, phone, role, is_active, userId]
    );

    // Return updated user
    const updatedUser = database.get(
      'SELECT id, username, full_name, email, phone, role, is_active FROM users WHERE id = ?',
      [userId]
    );

    return updatedUser;
  }));

  // Delete user
  ipcMain.handle('auth:deleteUser', createHandler(async (userId) => {
    // Soft delete - set is_active to 0
    database.run(
      'UPDATE users SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [userId]
    );

    return { success: true };
  }));

  // Get all users
  ipcMain.handle('auth:getAllUsers', createHandler(async () => {
    return database.all(
      'SELECT id, username, full_name, email, phone, role, is_active, last_login, created_at FROM users ORDER BY full_name'
    );
  }));

  // Change password
  ipcMain.handle('auth:changePassword', createHandler(async (userId, oldPassword, newPassword) => {
    // Get current user
    const user = database.get('SELECT password_hash FROM users WHERE id = ?', [userId]);
    if (!user) {
      throw new Error('User not found');
    }

    // Verify old password
    const isValidPassword = await bcrypt.compare(oldPassword, user.password_hash);
    if (!isValidPassword) {
      throw new Error('Invalid current password');
    }

    // Hash new password
    const saltRounds = 10;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    database.run(
      'UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [newPasswordHash, userId]
    );

    return { success: true };
  }));

  // Validate session
  ipcMain.handle('auth:validateSession', createHandler(async (sessionToken) => {
    const session = database.get(
      `SELECT s.*, u.id as user_id, u.username, u.full_name, u.role
       FROM sessions s
       JOIN users u ON s.user_id = u.id
       WHERE s.session_token = ? AND s.expires_at > CURRENT_TIMESTAMP AND u.is_active = 1`,
      [sessionToken]
    );

    if (!session) {
      throw new Error('Invalid or expired session');
    }

    return {
      valid: true,
      user: {
        id: session.user_id,
        username: session.username,
        full_name: session.full_name,
        role: session.role
      }
    };
  }));

  // Refresh session
  ipcMain.handle('auth:refreshSession', createHandler(async () => {
    // Implementation would depend on how sessions are managed
    // For now, return success
    return { success: true };
  }));

  console.log('Auth IPC handlers registered');
}

module.exports = { registerHandlers };