module.exports = {
  version: 2,
  name: 'workspace invitations and password reset tokens',
  async up(db) {
    await db.query(`CREATE TABLE IF NOT EXISTS workspace_invites (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      workspace_id INT NOT NULL,
      email VARCHAR(190) NOT NULL,
      token_hash CHAR(64) NOT NULL UNIQUE,
      invited_by INT NULL,
      expires_at DATETIME NOT NULL,
      accepted_at DATETIME NULL,
      revoked_at DATETIME NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_workspace_invites_workspace(workspace_id,email),
      CONSTRAINT fk_workspace_invite_workspace FOREIGN KEY(workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
      CONSTRAINT fk_workspace_invite_user FOREIGN KEY(invited_by) REFERENCES users(id) ON DELETE SET NULL
    ) ENGINE=InnoDB`);
    await db.query(`CREATE TABLE IF NOT EXISTS account_tokens (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      token_hash CHAR(64) NOT NULL UNIQUE,
      purpose ENUM('password_reset') NOT NULL,
      expires_at DATETIME NOT NULL,
      used_at DATETIME NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_account_tokens_user(user_id,purpose),
      CONSTRAINT fk_account_token_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB`);
  }
};
