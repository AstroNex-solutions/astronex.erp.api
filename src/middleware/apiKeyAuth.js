const crypto = require('crypto');
const { ApiKey, Tenant } = require('../models');

function hashApiKey(rawKey) {
  return crypto.createHash('sha256').update(String(rawKey)).digest('hex');
}

function generateApiKeyPair() {
  const randomPart = crypto.randomBytes(24).toString('hex');
  const rawKey = `ak_live_${randomPart}`;
  const keyPrefix = rawKey.slice(0, 14);
  const keyHash = hashApiKey(rawKey);
  const webhookSecret = `whsec_${crypto.randomBytes(16).toString('hex')}`;
  return { rawKey, keyPrefix, keyHash, webhookSecret };
}

function requireApiKey(requiredScope = null) {
  return async (req, res, next) => {
    try {
      const rawKey = req.headers['x-api-key'] || '';
      if (!rawKey) {
        return res.status(401).json({
          error: 'MISSING_API_KEY',
          message: 'Please provide your store API key in the x-api-key header.',
        });
      }

      const keyHash = hashApiKey(rawKey);
      const apiKey = await ApiKey.findOne({ where: { keyHash, isActive: true } });
      if (!apiKey) {
        return res.status(401).json({
          error: 'INVALID_API_KEY',
          message: 'API key is invalid or revoked.',
        });
      }

      const scopes = Array.isArray(apiKey.scopesJson) ? apiKey.scopesJson : [];
      if (requiredScope && !scopes.includes(requiredScope) && !scopes.includes('*')) {
        return res.status(403).json({
          error: 'INSUFFICIENT_SCOPE',
          message: `This API key is missing required scope: ${requiredScope}`,
        });
      }

      const tenant = await Tenant.findByPk(apiKey.tenantId);
      if (!tenant) {
        return res.status(404).json({ error: 'TENANT_NOT_FOUND', message: 'Store tenant not found.' });
      }

      // Non-blocking audit update
      apiKey.update({ lastUsedAt: new Date() }).catch(() => {});

      req.apiKey = apiKey;
      req.tenant = tenant;
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = {
  hashApiKey,
  generateApiKeyPair,
  requireApiKey,
};
