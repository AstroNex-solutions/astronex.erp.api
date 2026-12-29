const express = require('express');
const { sequelize, Branch, User } = require('../models');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/branches
router.get('/', async (req, res, next) => {
  try {
    const branches = await Branch.findAll({
      where: { tenantId: req.tenant.id },
      include: [
        {
          model: User,
          as: 'users',
          attributes: ['id', 'fullName', 'role', 'email'],
        },
      ],
      order: [['isPrimary', 'DESC'], ['createdAt', 'ASC']],
    });
    res.json({ items: branches });
  } catch (err) {
    next(err);
  }
});

// POST /api/branches
router.post('/', async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const { name, city, address, phone, managerName, isPrimary = false, isActive = true } = req.body || {};
    if (!name?.trim() || !city?.trim()) {
      await transaction.rollback();
      return res.status(400).json({ message: 'اسم الفرع والمدينة مطلوبان.' });
    }

    if (isPrimary) {
      await Branch.update({ isPrimary: false }, { where: { tenantId: req.tenant.id }, transaction });
    }

    const branch = await Branch.create(
      {
        tenantId: req.tenant.id,
        name: name.trim(),
        city: city.trim(),
        address: address?.trim() || null,
        phone: phone?.trim() || null,
        managerName: managerName?.trim() || null,
        isPrimary: Boolean(isPrimary),
        isActive: Boolean(isActive),
      },
      { transaction }
    );

    await transaction.commit();
    res.status(201).json({ item: branch });
  } catch (err) {
    await transaction.rollback();
    next(err);
  }
});

// PUT /api/branches/:id
router.put('/:id', async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const branch = await Branch.findOne({
      where: { id: req.params.id, tenantId: req.tenant.id },
      transaction,
    });
    if (!branch) {
      await transaction.rollback();
      return res.status(404).json({ message: 'الفرع غير موجود.' });
    }

    const { name, city, address, phone, managerName, isPrimary, isActive } = req.body || {};
    if (isPrimary === true) {
      await Branch.update({ isPrimary: false }, { where: { tenantId: req.tenant.id }, transaction });
    }

    await branch.update(
      {
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(city !== undefined ? { city: city.trim() } : {}),
        ...(address !== undefined ? { address: address?.trim() || null } : {}),
        ...(phone !== undefined ? { phone: phone?.trim() || null } : {}),
        ...(managerName !== undefined ? { managerName: managerName?.trim() || null } : {}),
        ...(typeof isPrimary === 'boolean' ? { isPrimary } : {}),
        ...(typeof isActive === 'boolean' ? { isActive } : {}),
      },
      { transaction }
    );

    await transaction.commit();
    res.json({ item: branch });
  } catch (err) {
    await transaction.rollback();
    next(err);
  }
});

// DELETE /api/branches/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const branch = await Branch.findOne({
      where: { id: req.params.id, tenantId: req.tenant.id },
    });
    if (!branch) return res.status(404).json({ message: 'الفرع غير موجود.' });
    if (branch.isPrimary) {
      return res.status(400).json({ message: 'لا يمكن حذف الفرع الرئيسي. عيّن فرعاً رئيسياً آخر أولاً.' });
    }
    await branch.destroy();
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
