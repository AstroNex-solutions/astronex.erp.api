const express = require('express');
const { ApiKey } = require('../models');
const { requireAuth } = require('../middleware/auth');
const { generateApiKeyPair } = require('../middleware/apiKeyAuth');

const router = express.Router();
router.use(requireAuth);

// GET /api/integrations/keys
router.get('/keys', async (req, res, next) => {
  try {
    const keys = await ApiKey.findAll({
      where: { tenantId: req.tenant.id },
      attributes: { exclude: ['keyHash'] },
      order: [['createdAt', 'DESC']],
    });
    res.json({ items: keys });
  } catch (err) {
    next(err);
  }
});

// POST /api/integrations/keys
router.post('/keys', async (req, res, next) => {
  try {
    const {
      name,
      webhookUrl = '',
      scopes = [
        'products:read',
        'orders:write',
        'orders:read',
        'invoices:read',
        'purchases:read',
        'customers:read',
        'customers:write',
      ],
    } = req.body || {};

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'يرجى إدخال اسم للربط / المتجر الإلكتروني.' });
    }

    const { rawKey, keyPrefix, keyHash, webhookSecret } = generateApiKeyPair();
    const record = await ApiKey.create({
      tenantId: req.tenant.id,
      name: name.trim(),
      keyPrefix,
      keyHash,
      scopesJson: Array.isArray(scopes) ? scopes : [],
      webhookUrl: webhookUrl?.trim() || null,
      webhookSecret,
      isActive: true,
    });

    const safe = record.toJSON();
    delete safe.keyHash;

    // Raw API key is returned ONCE upon creation
    res.status(201).json({
      item: safe,
      rawKey,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/integrations/keys/:id
router.put('/keys/:id', async (req, res, next) => {
  try {
    const key = await ApiKey.findOne({
      where: { id: req.params.id, tenantId: req.tenant.id },
    });
    if (!key) return res.status(404).json({ message: 'API key not found.' });

    const { name, webhookUrl, isActive, scopes } = req.body || {};
    await key.update({
      ...(name !== undefined ? { name: name.trim() } : {}),
      ...(webhookUrl !== undefined ? { webhookUrl: webhookUrl.trim() || null } : {}),
      ...(typeof isActive === 'boolean' ? { isActive } : {}),
      ...(Array.isArray(scopes) ? { scopesJson: scopes } : {}),
    });

    const safe = key.toJSON();
    delete safe.keyHash;
    res.json({ item: safe });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/integrations/keys/:id
router.delete('/keys/:id', async (req, res, next) => {
  try {
    const deleted = await ApiKey.destroy({
      where: { id: req.params.id, tenantId: req.tenant.id },
    });
    if (!deleted) return res.status(404).json({ message: 'API key not found.' });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
