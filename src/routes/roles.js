const express = require('express');
const { RolePermission } = require('../models');
const { requireAuth } = require('../middleware/auth');
const {
  PERMISSION_CATALOG,
  DEFAULT_ROLE_PERMISSIONS,
  ROLE_LABELS,
  ALL_KEYS,
} = require('../config/permissions');

const router = express.Router();
router.use(requireAuth);

// GET /api/roles
router.get('/', async (req, res, next) => {
  try {
    const customRows = await RolePermission.findAll({
      where: { tenantId: req.tenant.id },
    });
    const customMap = {};
    customRows.forEach((r) => {
      customMap[r.role] = Array.isArray(r.permissionsJson) ? r.permissionsJson : [];
    });

    const roles = Object.keys(DEFAULT_ROLE_PERMISSIONS).map((role) => ({
      role,
      label: ROLE_LABELS[role],
      permissions: role === 'owner' ? ALL_KEYS : customMap[role] || DEFAULT_ROLE_PERMISSIONS[role],
      locked: role === 'owner',
    }));

    res.json({
      catalog: PERMISSION_CATALOG,
      roles,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/roles/:role
router.put('/:role', async (req, res, next) => {
  try {
    const role = req.params.role;
    if (!DEFAULT_ROLE_PERMISSIONS[role]) {
      return res.status(400).json({ message: 'الدور الوظيفي غير صحيح.' });
    }
    if (role === 'owner') {
      return res.status(400).json({ message: 'لا يمكن تعديل صلاحيات المالك (Owner).' });
    }

    const incoming = Array.isArray(req.body?.permissions) ? req.body.permissions : [];
    const valid = incoming.filter((k) => ALL_KEYS.includes(k));

    const existing = await RolePermission.findOne({
      where: { tenantId: req.tenant.id, role },
    });

    if (existing) {
      await existing.update({ permissionsJson: valid });
    } else {
      await RolePermission.create({
        tenantId: req.tenant.id,
        role,
        permissionsJson: valid,
      });
    }

    res.json({
      role,
      permissions: valid,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
