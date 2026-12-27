const test = require('node:test');
const assert = require('node:assert/strict');
const { createOpaqueToken, hashOpaqueToken, canMasterUseApiPath, hasWorkspaceCapacity } = require('../auth-logic');

test('creates opaque invitation tokens and stable SHA-256 digests', () => {
  const token = createOpaqueToken();
  assert.equal(Buffer.from(token, 'base64url').length, 32);
  assert.equal(hashOpaqueToken(token), hashOpaqueToken(token));
  assert.notEqual(hashOpaqueToken(token), token);
});

test('limits master accounts to administrative API routes', () => {
  assert.equal(canMasterUseApiPath('/api/master/overview', 'GET'), true);
  assert.equal(canMasterUseApiPath('/api/workspaces', 'POST'), true);
  assert.equal(canMasterUseApiPath('/api/summary', 'GET'), false);
  assert.equal(canMasterUseApiPath('/api/workspaces/switch', 'POST'), false);
});

test('counts pending invitations toward the workspace member limit', () => {
  assert.equal(hasWorkspaceCapacity(1, 0, 2), true);
  assert.equal(hasWorkspaceCapacity(1, 1, 2), false);
  assert.equal(hasWorkspaceCapacity(2, 0, 2), false);
});
