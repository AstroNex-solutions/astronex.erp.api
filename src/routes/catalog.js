const express = require('express');
const { IndustryModule, BusinessActivity, PricingPlan } = require('../models');
const { ensurePricingSeeded } = require('../data/defaultPricingPlans');

const router = express.Router();

// GET /api/catalog/modules
router.get('/modules', async (req, res, next) => {
  try {
    const modules = await IndustryModule.findAll({
      order: [['sortOrder', 'ASC']],
      include: [
        {
          model: BusinessActivity,
          as: 'activities',
          order: [['sortOrder', 'ASC']],
        },
      ],
    });
    res.json({ modules });
  } catch (err) {
    next(err);
  }
});

// GET /api/catalog/activities
router.get('/activities', async (req, res, next) => {
  try {
    const where = {};
    if (req.query.moduleId) {
      where.moduleId = req.query.moduleId;
    }
    const activities = await BusinessActivity.findAll({
      where,
      order: [['sortOrder', 'ASC']],
    });
    res.json({ activities });
  } catch (err) {
    next(err);
  }
});

// GET /api/catalog/pricing?country=SA
router.get('/pricing', async (req, res, next) => {
  try {
    await ensurePricingSeeded(PricingPlan);
    const where = { isActive: true };
    if (req.query.country) {
      where.countryCode = String(req.query.country).toUpperCase();
    }
    const plans = await PricingPlan.findAll({
      where,
      order: [
        ['countryCode', 'ASC'],
        ['sortOrder', 'ASC'],
      ],
    });
    res.json({ plans });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
