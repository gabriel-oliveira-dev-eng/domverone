const crypto = require('crypto');

function createOpaqueToken() {
  return crypto.randomBytes(32).toString('base64url');
}

function hashOpaqueToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function canMasterUseApiPath(path, method) {
  return String(path).startsWith('/api/master/') || (method === 'POST' && path === '/api/workspaces');
}

function hasWorkspaceCapacity(memberCount, pendingCount, maxMembers) {
  return Number(memberCount) + Number(pendingCount) < Number(maxMembers);
}

module.exports = { createOpaqueToken, hashOpaqueToken, canMasterUseApiPath, hasWorkspaceCapacity };
