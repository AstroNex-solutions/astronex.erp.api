const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// 1. Specialized Perfume & Cosmetics Item Card (Section 1 of PDF)
const CosmeticItem = sequelize.define(
  'CosmeticItem',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: { type: DataTypes.UUID, allowNull: false, field: 'tenant_id' },
    sku: { type: DataTypes.STRING(64), allowNull: false },
    barcode: { type: DataTypes.STRING(80), allowNull: true },
    nameAr: { type: DataTypes.STRING(180), allowNull: false, field: 'name_ar' },
    nameEn: { type: DataTypes.STRING(180), allowNull: true, field: 'name_en' },
    brand: { type: DataTypes.STRING(100), allowNull: true },
    productType: {
      type: DataTypes.STRING(40),
      allowNull: false,
      defaultValue: 'perfume', // perfume, gift_set, decant, bakhoor, skincare, makeup, voucher
      field: 'product_type',
    },
    concentration: { type: DataTypes.STRING(30), allowNull: true }, // EDT, EDP, Extrait, Parfum, Mist
    volumeMl: { type: DataTypes.DECIMAL(10, 2), allowNull: true, field: 'volume_ml' },
    unit: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'ml' },
    gender: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'unisex' }, // men, women, unisex
    fragranceFamiliesJson: { type: DataTypes.JSON, allowNull: false, defaultValue: [], field: 'fragrance_families_json' },
    topNotes: { type: DataTypes.STRING(255), allowNull: true, field: 'top_notes' },
    middleNotes: { type: DataTypes.STRING(255), allowNull: true, field: 'middle_notes' },
    baseNotes: { type: DataTypes.STRING(255), allowNull: true, field: 'base_notes' },
    seasonsJson: { type: DataTypes.JSON, allowNull: false, defaultValue: [], field: 'seasons_json' },
    regulatoryRegNo: { type: DataTypes.STRING(100), allowNull: true, field: 'regulatory_reg_no' },
    batchNo: { type: DataTypes.STRING(80), allowNull: true, field: 'batch_no' },
    expiryDate: { type: DataTypes.DATEONLY, allowNull: true, field: 'expiry_date' },
    // Cosmetics-specific fields
    shadeCode: { type: DataTypes.STRING(60), allowNull: true, field: 'shade_code' },
    skinType: { type: DataTypes.STRING(60), allowNull: true, field: 'skin_type' },
    paoMonths: { type: DataTypes.INTEGER, allowNull: true, field: 'pao_months' },
    tagsJson: { type: DataTypes.JSON, allowNull: false, defaultValue: [], field: 'tags_json' },
    costPrice: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: 'cost_price' },
    price: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    salePrice: { type: DataTypes.DECIMAL(12, 2), allowNull: true, field: 'sale_price' },
    stockQty: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'stock_qty' },
    showroomAvailable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'showroom_available' },
    isNonReturnable: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_non_returnable' },
  },
  { tableName: 'cosmetic_items', timestamps: true }
);

// 2. Decant Conversion Batches (Bottle -> Small Decants with Waste & Profit Tracking)
const DecantBatch = sequelize.define(
  'DecantBatch',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: { type: DataTypes.UUID, allowNull: false, field: 'tenant_id' },
    sourceItemId: { type: DataTypes.UUID, allowNull: true, field: 'source_item_id' },
    sourceItemName: { type: DataTypes.STRING(180), allowNull: false, field: 'source_item_name' },
    bottlesUsed: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, field: 'bottles_used' },
    bottleVolumeMl: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 100, field: 'bottle_volume_ml' },
    decantSizeMl: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 10, field: 'decant_size_ml' },
    wasteMl: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 3, field: 'waste_ml' },
    producedCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 9, field: 'produced_count' },
    bottleCost: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: 'bottle_cost' },
    vialCostEach: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: 'vial_cost_each' },
    fullBottleSellPrice: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: 'full_bottle_sell_price' },
    decantSellPrice: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: 'decant_sell_price' },
    totalDecantRevenue: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: 'total_decant_revenue' },
    netDecantProfit: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: 'net_decant_profit' },
  },
  { tableName: 'cosmetic_decant_batches', timestamps: true }
);

// 3. Pricing, Offers (2+1), Coupons, Free Samples & Gift Vouchers
const CosmeticPromo = sequelize.define(
  'CosmeticPromo',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: { type: DataTypes.UUID, allowNull: false, field: 'tenant_id' },
    code: { type: DataTypes.STRING(50), allowNull: false },
    titleAr: { type: DataTypes.STRING(160), allowNull: false, field: 'title_ar' },
    promoType: {
      type: DataTypes.STRING(40),
      allowNull: false,
      defaultValue: 'bogo_2_1', // bogo_2_1, coupon_pct, coupon_fixed, free_sample, gift_voucher
      field: 'promo_type',
    },
    discountValue: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: 'discount_value' },
    voucherBalance: { type: DataTypes.DECIMAL(12, 2), allowNull: true, field: 'voucher_balance' },
    minOrderAmount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: 'min_order_amount' },
    startsAt: { type: DataTypes.DATEONLY, allowNull: true, field: 'starts_at' },
    endsAt: { type: DataTypes.DATEONLY, allowNull: true, field: 'ends_at' },
    usageCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'usage_count' },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'is_active' },
  },
  { tableName: 'cosmetic_promos', timestamps: true }
);

// 4. Gifting, Wrapping, Voice/Video Messages & Shipping Orders
const CosmeticGiftOrder = sequelize.define(
  'CosmeticGiftOrder',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: { type: DataTypes.UUID, allowNull: false, field: 'tenant_id' },
    orderNo: { type: DataTypes.STRING(50), allowNull: false, field: 'order_no' },
    senderName: { type: DataTypes.STRING(120), allowNull: false, field: 'sender_name' },
    recipientName: { type: DataTypes.STRING(120), allowNull: false, field: 'recipient_name' },
    recipientPhone: { type: DataTypes.STRING(40), allowNull: true, field: 'recipient_phone' },
    recipientAddress: { type: DataTypes.STRING(255), allowNull: true, field: 'recipient_address' },
    shippingZone: { type: DataTypes.STRING(80), allowNull: true, field: 'shipping_zone' },
    shippingFee: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'shipping_fee' },
    carrier: { type: DataTypes.STRING(60), allowNull: true }, // SMSA, Aramex, Tamex, Bosta
    trackingNo: { type: DataTypes.STRING(80), allowNull: true, field: 'tracking_no' },
    giftWrapFee: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'gift_wrap_fee' },
    giftCardFee: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'gift_card_fee' },
    giftMessage: { type: DataTypes.TEXT, allowNull: true, field: 'gift_message' },
    mediaMessageUrl: { type: DataTypes.STRING(255), allowNull: true, field: 'media_message_url' },
    paymentMethod: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'card', field: 'payment_method' },
    orderTotal: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0, field: 'order_total' },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'preparing' }, // preparing, wrapped, shipped, delivered
  },
  { tableName: 'cosmetic_gift_orders', timestamps: true }
);

// 5. Returns Portal & Policy Enforcement (Section 6 of PDF)
const CosmeticReturn = sequelize.define(
  'CosmeticReturn',
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    tenantId: { type: DataTypes.UUID, allowNull: false, field: 'tenant_id' },
    returnNo: { type: DataTypes.STRING(50), allowNull: false, field: 'return_no' },
    orderNo: { type: DataTypes.STRING(50), allowNull: false, field: 'order_no' },
    customerName: { type: DataTypes.STRING(120), allowNull: false, field: 'customer_name' },
    itemName: { type: DataTypes.STRING(180), allowNull: false, field: 'item_name' },
    reason: { type: DataTypes.STRING(255), allowNull: false },
    returnFee: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0, field: 'return_fee' },
    hasOriginalBox: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'has_original_box' },
    unboxingMediaUrl: { type: DataTypes.STRING(255), allowNull: true, field: 'unboxing_media_url' },
    status: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'submitted', // submitted, approved, received, inspected, refunded, rejected
    },
  },
  { tableName: 'cosmetic_returns', timestamps: true }
);

module.exports = {
  CosmeticItem,
  DecantBatch,
  CosmeticPromo,
  CosmeticGiftOrder,
  CosmeticReturn,
};
