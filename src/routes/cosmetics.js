const express = require('express');
const {
  CosmeticItem,
  DecantBatch,
  CosmeticPromo,
  CosmeticGiftOrder,
  CosmeticReturn,
} = require('../models');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// ==================== 1. SPECIALIZED ITEMS (CATALOG + FEFO) ====================

router.get('/items', async (req, res, next) => {
  try {
    const items = await CosmeticItem.findAll({
      where: { tenantId: req.tenant.id },
      order: [['createdAt', 'DESC']],
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post('/items', async (req, res, next) => {
  try {
    const b = req.body || {};
    if (!b.nameAr?.trim()) {
      return res.status(400).json({ message: 'اسم الصنف بالعربية مطلوب.' });
    }
    const item = await CosmeticItem.create({
      tenantId: req.tenant.id,
      sku: b.sku?.trim() || `COS-${Date.now().toString(36).toUpperCase()}`,
      barcode: b.barcode?.trim() || null,
      nameAr: b.nameAr.trim(),
      nameEn: b.nameEn?.trim() || null,
      brand: b.brand?.trim() || null,
      productType: b.productType || 'perfume',
      concentration: b.concentration || null,
      volumeMl: b.volumeMl ? Number(b.volumeMl) : null,
      unit: b.unit || 'ml',
      gender: b.gender || 'unisex',
      fragranceFamiliesJson: Array.isArray(b.fragranceFamiliesJson) ? b.fragranceFamiliesJson : [],
      topNotes: b.topNotes || null,
      middleNotes: b.middleNotes || null,
      baseNotes: b.baseNotes || null,
      seasonsJson: Array.isArray(b.seasonsJson) ? b.seasonsJson : [],
      regulatoryRegNo: b.regulatoryRegNo || null,
      batchNo: b.batchNo || null,
      expiryDate: b.expiryDate || null,
      shadeCode: b.shadeCode || null,
      skinType: b.skinType || null,
      paoMonths: b.paoMonths ? Number(b.paoMonths) : null,
      tagsJson: Array.isArray(b.tagsJson) ? b.tagsJson : [],
      costPrice: Number(b.costPrice || 0),
      price: Number(b.price || 0),
      salePrice: b.salePrice ? Number(b.salePrice) : null,
      stockQty: Number(b.stockQty || 0),
      showroomAvailable: b.showroomAvailable !== undefined ? Boolean(b.showroomAvailable) : true,
      isNonReturnable: Boolean(b.isNonReturnable),
    });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

router.delete('/items/:id', async (req, res, next) => {
  try {
    await CosmeticItem.destroy({ where: { id: req.params.id, tenantId: req.tenant.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ==================== 2. DECANTS CONVERSION (تقسيمات العطور) ====================

router.get('/decants', async (req, res, next) => {
  try {
    const items = await DecantBatch.findAll({
      where: { tenantId: req.tenant.id },
      order: [['createdAt', 'DESC']],
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post('/decants', async (req, res, next) => {
  try {
    const b = req.body || {};
    const bottlesUsed = Math.max(1, Number(b.bottlesUsed || 1));
    const bottleVolumeMl = Math.max(10, Number(b.bottleVolumeMl || 100));
    const decantSizeMl = Math.max(1, Number(b.decantSizeMl || 10));
    const wasteMl = Math.max(0, Number(b.wasteMl || 0));
    const usableMl = Math.max(0, bottlesUsed * bottleVolumeMl - wasteMl);
    const producedCount = Math.floor(usableMl / decantSizeMl);

    const bottleCost = Number(b.bottleCost || 0);
    const vialCostEach = Number(b.vialCostEach || 0);
    const fullBottleSellPrice = Number(b.fullBottleSellPrice || 0);
    const decantSellPrice = Number(b.decantSellPrice || 0);
    const totalDecantRevenue = Number((producedCount * decantSellPrice).toFixed(2));
    const totalCost = bottlesUsed * bottleCost + producedCount * vialCostEach;
    const netDecantProfit = Number((totalDecantRevenue - totalCost).toFixed(2));

    let sourceName = b.sourceItemName || 'زجاجة عطر أصلية';
    if (b.sourceItemId) {
      const src = await CosmeticItem.findOne({
        where: { id: b.sourceItemId, tenantId: req.tenant.id },
      });
      if (src) {
        sourceName = src.nameAr;
        if (src.stockQty >= bottlesUsed) {
          await src.update({ stockQty: src.stockQty - bottlesUsed });
        }
      }
    }

    const item = await DecantBatch.create({
      tenantId: req.tenant.id,
      sourceItemId: b.sourceItemId || null,
      sourceItemName: sourceName,
      bottlesUsed,
      bottleVolumeMl,
      decantSizeMl,
      wasteMl,
      producedCount,
      bottleCost,
      vialCostEach,
      fullBottleSellPrice,
      decantSellPrice,
      totalDecantRevenue,
      netDecantProfit,
    });

    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

// ==================== 3. PROMOS, 2+1, COUPONS & GIFT VOUCHERS ====================

router.get('/promos', async (req, res, next) => {
  try {
    const items = await CosmeticPromo.findAll({
      where: { tenantId: req.tenant.id },
      order: [['createdAt', 'DESC']],
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post('/promos', async (req, res, next) => {
  try {
    const b = req.body || {};
    if (!b.code?.trim() || !b.titleAr?.trim()) {
      return res.status(400).json({ message: 'الكود وعنوان العرض مطلوبان.' });
    }
    const item = await CosmeticPromo.create({
      tenantId: req.tenant.id,
      code: b.code.trim().toUpperCase(),
      titleAr: b.titleAr.trim(),
      promoType: b.promoType || 'bogo_2_1',
      discountValue: Number(b.discountValue || 0),
      voucherBalance: b.promoType === 'gift_voucher' ? Number(b.voucherBalance || b.discountValue || 0) : null,
      minOrderAmount: Number(b.minOrderAmount || 0),
      startsAt: b.startsAt || null,
      endsAt: b.endsAt || null,
      isActive: true,
    });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

router.put('/promos/:id', async (req, res, next) => {
  try {
    const promo = await CosmeticPromo.findOne({ where: { id: req.params.id, tenantId: req.tenant.id } });
    if (!promo) return res.status(404).json({ message: 'العرض غير موجود.' });
    await promo.update({ isActive: Boolean(req.body?.isActive) });
    res.json({ item: promo });
  } catch (err) {
    next(err);
  }
});

// ==================== 4. GIFTING & SHIPPING ORDERS ====================

router.get('/gifts', async (req, res, next) => {
  try {
    const items = await CosmeticGiftOrder.findAll({
      where: { tenantId: req.tenant.id },
      order: [['createdAt', 'DESC']],
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post('/gifts', async (req, res, next) => {
  try {
    const b = req.body || {};
    if (!b.senderName?.trim() || !b.recipientName?.trim()) {
      return res.status(400).json({ message: 'اسم المرسل واسم المستلم مطلوبان.' });
    }
    const item = await CosmeticGiftOrder.create({
      tenantId: req.tenant.id,
      orderNo: b.orderNo?.trim() || `GFT-${Date.now().toString(36).toUpperCase()}`,
      senderName: b.senderName.trim(),
      recipientName: b.recipientName.trim(),
      recipientPhone: b.recipientPhone || null,
      recipientAddress: b.recipientAddress || null,
      shippingZone: b.shippingZone || 'داخل المدينة',
      shippingFee: Number(b.shippingFee || 0),
      carrier: b.carrier || 'SMSA',
      trackingNo: b.trackingNo || `TRK-${Math.floor(100000 + Math.random() * 900000)}`,
      giftWrapFee: Number(b.giftWrapFee || 0),
      giftCardFee: Number(b.giftCardFee || 0),
      giftMessage: b.giftMessage || null,
      mediaMessageUrl: b.mediaMessageUrl || null,
      paymentMethod: b.paymentMethod || 'card',
      orderTotal: Number(b.orderTotal || 0),
      status: b.status || 'preparing',
    });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

router.put('/gifts/:id', async (req, res, next) => {
  try {
    const order = await CosmeticGiftOrder.findOne({ where: { id: req.params.id, tenantId: req.tenant.id } });
    if (!order) return res.status(404).json({ message: 'الطلب غير موجود.' });
    await order.update({ status: req.body?.status || order.status });
    res.json({ item: order });
  } catch (err) {
    next(err);
  }
});

// ==================== 5. RETURNS PORTAL (5-STAGE WORKFLOW) ====================

router.get('/returns', async (req, res, next) => {
  try {
    const items = await CosmeticReturn.findAll({
      where: { tenantId: req.tenant.id },
      order: [['createdAt', 'DESC']],
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post('/returns', async (req, res, next) => {
  try {
    const b = req.body || {};
    if (!b.orderNo?.trim() || !b.customerName?.trim() || !b.itemName?.trim()) {
      return res.status(400).json({ message: 'رقم الطلب واسم العميل والصنف مطلوبة.' });
    }
    const item = await CosmeticReturn.create({
      tenantId: req.tenant.id,
      returnNo: `RET-${Date.now().toString(36).toUpperCase()}`,
      orderNo: b.orderNo.trim(),
      customerName: b.customerName.trim(),
      itemName: b.itemName.trim(),
      reason: b.reason?.trim() || 'وصول العبوة تالفة',
      returnFee: Number(b.returnFee || 0),
      hasOriginalBox: b.hasOriginalBox !== undefined ? Boolean(b.hasOriginalBox) : true,
      unboxingMediaUrl: b.unboxingMediaUrl || null,
      status: 'submitted',
    });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

router.put('/returns/:id', async (req, res, next) => {
  try {
    const ret = await CosmeticReturn.findOne({ where: { id: req.params.id, tenantId: req.tenant.id } });
    if (!ret) return res.status(404).json({ message: 'طلب الإرجاع غير موجود.' });
    const allowed = ['submitted', 'approved', 'received', 'inspected', 'refunded', 'rejected'];
    if (req.body?.status && allowed.includes(req.body.status)) {
      await ret.update({ status: req.body.status });
    }
    res.json({ item: ret });
  } catch (err) {
    next(err);
  }
});

// ==================== 6. SPECIALIZED REPORTS (SECTION 9 OF PDF) ====================

router.get('/reports', async (req, res, next) => {
  try {
    const [items, decants, promos, gifts, returns] = await Promise.all([
      CosmeticItem.findAll({ where: { tenantId: req.tenant.id } }),
      DecantBatch.findAll({ where: { tenantId: req.tenant.id } }),
      CosmeticPromo.findAll({ where: { tenantId: req.tenant.id } }),
      CosmeticGiftOrder.findAll({ where: { tenantId: req.tenant.id } }),
      CosmeticReturn.findAll({ where: { tenantId: req.tenant.id } }),
    ]);

    const now = Date.now();
    const days90 = 90 * 24 * 60 * 60 * 1000;

    // 1. By Brand & Fragrance Family
    const byBrand = {};
    const byFamily = {};
    const expiringSoon = [];

    items.forEach((it) => {
      const b = it.brand || 'غير مصنف';
      byBrand[b] = (byBrand[b] || 0) + Number(it.stockQty || 0);
      (Array.isArray(it.fragranceFamiliesJson) ? it.fragranceFamiliesJson : []).forEach((f) => {
        byFamily[f] = (byFamily[f] || 0) + 1;
      });
      if (it.expiryDate) {
        const expMs = new Date(it.expiryDate).getTime();
        if (expMs - now <= days90) {
          expiringSoon.push({
            id: it.id,
            nameAr: it.nameAr,
            batchNo: it.batchNo,
            expiryDate: it.expiryDate,
            stockQty: it.stockQty,
            daysLeft: Math.ceil((expMs - now) / (24 * 60 * 60 * 1000)),
          });
        }
      }
    });

    // 2. Decant vs Full Bottle Profitability
    const decantTotalRev = decants.reduce((s, d) => s + Number(d.totalDecantRevenue || 0), 0);
    const fullBottleEquivRev = decants.reduce(
      (s, d) => s + Number(d.fullBottleSellPrice || 0) * Number(d.bottlesUsed || 1),
      0
    );
    const decantUpliftPct =
      fullBottleEquivRev > 0
        ? Number((((decantTotalRev - fullBottleEquivRev) / fullBottleEquivRev) * 100).toFixed(1))
        : 0;

    // 3. Returns by Reason
    const returnReasons = {};
    returns.forEach((r) => {
      returnReasons[r.reason] = (returnReasons[r.reason] || 0) + 1;
    });

    res.json({
      totals: {
        itemsCount: items.length,
        totalStockUnits: items.reduce((s, i) => s + Number(i.stockQty || 0), 0),
        expiringSoonCount: expiringSoon.length,
        activePromosCount: promos.filter((p) => p.isActive).length,
        giftOrdersCount: gifts.length,
        returnsCount: returns.length,
        decantTotalRev,
        fullBottleEquivRev,
        decantUpliftPct,
      },
      byBrand: Object.entries(byBrand).map(([brand, stock]) => ({ brand, stock })),
      byFamily: Object.entries(byFamily).map(([family, count]) => ({ family, count })),
      expiringSoon: expiringSoon.sort((a, b) => a.daysLeft - b.daysLeft),
      returnReasons: Object.entries(returnReasons).map(([reason, count]) => ({ reason, count })),
    });
  } catch (err) {
    next(err);
  }
});

// ==================== 7. ONE-CLICK DEMO SEED FOR COSMETICS ====================

router.post('/seed-demo', async (req, res, next) => {
  try {
    const tid = req.tenant.id;
    const count = await CosmeticItem.count({ where: { tenantId: tid } });
    if (count > 0) {
      return res.json({ seeded: false, message: 'البيانات موجودة بالفعل.' });
    }

    const soonDate = new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const futureDate = new Date(Date.now() + 480 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const createdItems = await CosmeticItem.bulkCreate([
      {
        tenantId: tid,
        sku: 'PRF-OUD-100',
        barcode: '628100100101',
        nameAr: 'عود ملكي إكستريت 100 مل',
        nameEn: 'Royal Oud Extrait 100ml',
        brand: 'أسترونيكس للعطور',
        productType: 'perfume',
        concentration: 'Extrait',
        volumeMl: 100,
        unit: 'ml',
        gender: 'unisex',
        fragranceFamiliesJson: ['خشبي وفانيليا', 'شرقي وعود'],
        topNotes: 'زعفران، برغموت',
        middleNotes: 'ورد طائفي، عنبر',
        baseNotes: 'عود كمبودي، مسك أبيض',
        seasonsJson: ['شتوي', 'خريفي'],
        regulatoryRegNo: 'SFDA-COS-2026-8841',
        batchNo: 'B-2604-A',
        expiryDate: futureDate,
        tagsJson: ['الأكثر مبيعاً', 'إصدار محدود'],
        costPrice: 140,
        price: 320,
        salePrice: 280,
        stockQty: 42,
        showroomAvailable: true,
        isNonReturnable: true,
      },
      {
        tenantId: tid,
        sku: 'PRF-CIT-50',
        barcode: '628100100102',
        nameAr: 'فانيليا مسك EDP 50 مل',
        nameEn: 'Vanilla Musk EDP 50ml',
        brand: 'ميكونوس',
        productType: 'perfume',
        concentration: 'EDP',
        volumeMl: 50,
        unit: 'ml',
        gender: 'women',
        fragranceFamiliesJson: ['زهري', 'مسكي', 'حلويات'],
        topNotes: 'ياسمين، كمثرى',
        middleNotes: 'فانيليا مدغشقر، كراميل',
        baseNotes: 'مسك ناعم، خشب الصندل',
        seasonsJson: ['صيفي', 'ربيعي'],
        regulatoryRegNo: 'SFDA-COS-2026-4412',
        batchNo: 'B-2511-C',
        expiryDate: soonDate,
        tagsJson: ['جديد'],
        costPrice: 85,
        price: 195,
        stockQty: 18,
        showroomAvailable: true,
        isNonReturnable: true,
      },
      {
        tenantId: tid,
        sku: 'COS-LIP-04',
        barcode: '628100100201',
        nameAr: 'أحمر شفاه مخملي ثابت — درجة 04 روز',
        nameEn: 'Velvet Matte Lipstick — 04 Rose',
        brand: 'بيوتي لاين',
        productType: 'makeup',
        volumeMl: 4.5,
        unit: 'g',
        gender: 'women',
        regulatoryRegNo: 'EDA-2026-9910',
        batchNo: 'M-2601-R',
        expiryDate: futureDate,
        shadeCode: '04 Dusty Rose',
        skinType: 'جميع أنواع البشرة',
        paoMonths: 12,
        tagsJson: ['الأكثر مبيعاً'],
        costPrice: 32,
        price: 89,
        stockQty: 65,
        showroomAvailable: true,
        isNonReturnable: true,
      },
    ]);

    await DecantBatch.create({
      tenantId: tid,
      sourceItemId: createdItems[0].id,
      sourceItemName: createdItems[0].nameAr,
      bottlesUsed: 1,
      bottleVolumeMl: 100,
      decantSizeMl: 10,
      wasteMl: 3,
      producedCount: 9,
      bottleCost: 140,
      vialCostEach: 6,
      fullBottleSellPrice: 320,
      decantSellPrice: 55,
      totalDecantRevenue: 495,
      netDecantProfit: 301,
    });

    await CosmeticPromo.bulkCreate([
      {
        tenantId: tid,
        code: 'BUY2GET1',
        titleAr: 'عرض 2+1 على العطور الرجالية والنسائية',
        promoType: 'bogo_2_1',
        discountValue: 1,
        minOrderAmount: 250,
        usageCount: 24,
        isActive: true,
      },
      {
        tenantId: tid,
        code: 'GIFT500',
        titleAr: 'قسيمة هدايا فاخرة قابلة للاستهلاك',
        promoType: 'gift_voucher',
        discountValue: 500,
        voucherBalance: 350,
        usageCount: 1,
        isActive: true,
      },
    ]);

    await CosmeticGiftOrder.create({
      tenantId: tid,
      orderNo: 'GFT-2026-101',
      senderName: 'سارة العتيبي',
      recipientName: 'نورة القحطاني',
      recipientPhone: '0551234567',
      recipientAddress: 'الرياض — حي الملقا',
      shippingZone: 'الرياض (شحن مجاني)',
      shippingFee: 0,
      carrier: 'SMSA',
      trackingNo: 'SMSA-984512',
      giftWrapFee: 15,
      giftCardFee: 10,
      giftMessage: 'كل عام وأنتِ بخير وأجمل عطر لأغلى إنسانة ✨',
      paymentMethod: 'tabby',
      orderTotal: 345,
      status: 'wrapped',
    });

    await CosmeticReturn.create({
      tenantId: tid,
      returnNo: 'RET-2026-014',
      orderNo: 'ORD-8821',
      customerName: 'خالد السبيعي',
      itemName: 'فانيليا مسك EDP 50 مل',
      reason: 'وصول العبوة تالفة أثناء الشحن',
      returnFee: 19,
      hasOriginalBox: true,
      unboxingMediaUrl: 'https://storage.example.com/unboxing-8821.mp4',
      status: 'inspected',
    });

    res.json({ seeded: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
