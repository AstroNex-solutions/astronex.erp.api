const express = require('express');
const { Category, TenantModule } = require('../models');
const { requireAuth } = require('../middleware/auth');
const { getRecommendedCategories } = require('../config/categoryTemplates');

const router = express.Router();
router.use(requireAuth);

async function getTenantModuleIds(tenantId) {
  const mods = await TenantModule.findAll({
    where: { tenantId, enabled: true },
  });
  return mods.map((m) => m.moduleId);
}

async function applyDefaultCategoriesForTenant(tenant) {
  const moduleIds = await getTenantModuleIds(tenant.id);
  const recommended = getRecommendedCategories(tenant.primaryActivityId, moduleIds);
  const existing = await Category.findAll({ where: { tenantId: tenant.id } });
  const existingNames = new Set(existing.map((c) => c.name.trim()));

  const toCreate = recommended
    .filter((item) => !existingNames.has(item.name.trim()))
    .map((item) => ({
      tenantId: tenant.id,
      name: item.name,
      nameEn: item.nameEn || null,
      moduleId: item.moduleId,
      activityId: item.activityId,
      color: item.color,
      isDefault: true,
      isActive: true,
    }));

  if (toCreate.length > 0) {
    await Category.bulkCreate(toCreate);
  }
  return toCreate.length;
}

// GET /api/categories
// Auto-seeds activity-specific categories the first time a merchant opens them!
router.get('/', async (req, res, next) => {
  try {
    const count = await Category.count({ where: { tenantId: req.tenant.id } });
    if (count === 0) {
      await applyDefaultCategoriesForTenant(req.tenant);
    }
    const items = await Category.findAll({
      where: { tenantId: req.tenant.id },
      order: [['isDefault', 'DESC'], ['createdAt', 'ASC']],
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

// GET /api/categories/templates
router.get('/templates', async (req, res, next) => {
  try {
    const moduleIds = await getTenantModuleIds(req.tenant.id);
    const templates = getRecommendedCategories(req.tenant.primaryActivityId, moduleIds);
    res.json({ templates });
  } catch (err) {
    next(err);
  }
});

// POST /api/categories/apply-defaults
router.post('/apply-defaults', async (req, res, next) => {
  try {
    const added = await applyDefaultCategoriesForTenant(req.tenant);
    const items = await Category.findAll({
      where: { tenantId: req.tenant.id },
      order: [['isDefault', 'DESC'], ['createdAt', 'ASC']],
    });
    res.json({ added, items });
  } catch (err) {
    next(err);
  }
});

// POST /api/categories
router.post('/', async (req, res, next) => {
  try {
    const { name, nameEn = '', color = '#0066FF', isActive = true } = req.body || {};
    if (!name?.trim()) {
      return res.status(400).json({ message: 'اسم التصنيف مطلوب.' });
    }
    const item = await Category.create({
      tenantId: req.tenant.id,
      name: name.trim(),
      nameEn: nameEn?.trim() || null,
      activityId: req.tenant.primaryActivityId,
      color,
      isDefault: false,
      isActive: Boolean(isActive),
    });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

// PUT /api/categories/:id
router.put('/:id', async (req, res, next) => {
  try {
    const item = await Category.findOne({
      where: { id: req.params.id, tenantId: req.tenant.id },
    });
    if (!item) return res.status(404).json({ message: 'التصنيف غير موجود.' });
    const { name, nameEn, color, isActive } = req.body || {};
    await item.update({
      ...(name !== undefined ? { name: name.trim() } : {}),
      ...(nameEn !== undefined ? { nameEn: nameEn?.trim() || null } : {}),
      ...(color !== undefined ? { color } : {}),
      ...(typeof isActive === 'boolean' ? { isActive } : {}),
    });
    res.json({ item });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/categories/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Category.destroy({
      where: { id: req.params.id, tenantId: req.tenant.id },
    });
    if (!deleted) return res.status(404).json({ message: 'التصنيف غير موجود.' });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
