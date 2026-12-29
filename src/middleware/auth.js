const jwt = require('jsonwebtoken');
const { User, Tenant } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || 'astronex_dev_jwt_secret_change_in_prod';

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Unauthorized: missing token' });
    }

    const token = authHeader.slice(7);
    const payload = jwt.verify(token, JWT_SECRET);

    const user = await User.findByPk(payload.userId, {
      attributes: { exclude: ['passwordHash'] },
    });
    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Unauthorized: user not found or inactive' });
    }

    const tenant = await Tenant.findByPk(user.tenantId);
    if (!tenant) {
      return res.status(401).json({ message: 'Unauthorized: tenant not found' });
    }

    req.user = user;
    req.tenant = tenant;
    next();
  } catch {
    return res.status(401).json({ message: 'Unauthorized: invalid or expired token' });
  }
}

module.exports = { requireAuth, JWT_SECRET };
