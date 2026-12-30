const crypto = require('crypto');

function generateInviteCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'PX27-';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return code;
}

function generateShareToken() {
  return crypto.randomBytes(18).toString('base64url');
}

module.exports = {
  generateInviteCode,
  generateShareToken,
};
