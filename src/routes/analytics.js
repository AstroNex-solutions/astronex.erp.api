const express = require('express');
const jwt = require('jsonwebtoken');
const { PlatformVisit, ActiveSession, User, Tenant } = require('../models');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

function parseUserAgent(ua = '') {
  const s = String(ua);
  let deviceType = 'desktop';
  if (/ipad|tablet|playbook|silk/i.test(s)) {
    deviceType = 'tablet';
  } else if (/mobile|android|iphone|ipod|blackberry|iemobile|opera mini/i.test(s)) {
    deviceType = 'mobile';
  }

  let browser = 'Other';
  if (/edg\//i.test(s)) browser = 'Edge';
  else if (/opr\/|opera/i.test(s)) browser = 'Opera';
  else if (/chrome|crios/i.test(s)) browser = 'Chrome';
  else if (/firefox|fxios/i.test(s)) browser = 'Firefox';
  else if (/safari/i.test(s)) browser = 'Safari';

  return { deviceType, browser };
}

function detectSource(referrer = '', utmSource = '') {
  const utm = String(utmSource || '').trim().toLowerCase();
  if (utm) return utm.slice(0, 60);

  const ref = String(referrer || '').trim().toLowerCase();
  if (!ref) return 'direct';
  if (ref.includes('google.')) return 'google';
  if (ref.includes('facebook.') || ref.includes('fb.')) return 'facebook';
  if (ref.includes('instagram.')) return 'instagram';
  if (ref.includes('tiktok.')) return 'tiktok';
  if (ref.includes('linkedin.')) return 'linkedin';
  if (ref.includes('t.co') || ref.includes('twitter.') || ref.includes('x.com')) return 'x';
  if (ref.includes('whatsapp') || ref.includes('wa.me')) return 'whatsapp';
  if (ref.includes('youtube.') || ref.includes('youtu.be')) return 'youtube';

  try {
    const host = new URL(ref).hostname.replace(/^www\./, '');
    if (host === 'localhost' || host === '127.0.0.1') return 'direct';
    return host.slice(0, 60);
  } catch {
    return 'referral';
  }
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0].trim().slice(0, 60);
  return String(req.socket?.remoteAddress || '127.0.0.1').replace(/^::ffff:/, '').slice(0, 60);
}

// POST /api/analytics/track
// Lightweight public endpoint called on route navigation + 60s heartbeat
router.post('/track', async (req, res) => {
  try {
    const body = req.body || {};
    const sessionId = String(body.sessionId || '').trim().slice(0, 80);
    if (!sessionId) return res.status(200).json({ ok: false });

    const path = String(body.path || '/').split('?')[0].slice(0, 255) || '/';
    const isHeartbeat = Boolean(body.heartbeat);
    const countryCode = String(body.countryCode || 'SA').toUpperCase().slice(0, 8);
    const referrer = body.referrer ? String(body.referrer).slice(0, 255) : null;
    const source = detectSource(referrer, body.utmSource);
    const { deviceType, browser } = parseUserAgent(req.headers['user-agent']);
    const ipAddress = getClientIp(req);

    // Optional non-blocking auth extraction
    let userId = null;
    let userName = null;
    let userEmail = null;
    let userRole = null;
    let tenantId = null;
    let tenantName = null;

    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      try {
        const decoded = jwt.verify(authHeader.slice(7), JWT_SECRET);
        if (decoded?.userId) {
          const user = await User.findByPk(decoded.userId, {
            attributes: ['id', 'fullName', 'email', 'role', 'tenantId'],
            include: [{ model: Tenant, as: 'tenant', attributes: ['id', 'brandName'] }],
          });
          if (user) {
            userId = user.id;
            userName = user.fullName;
            userEmail = user.email;
            userRole = user.role;
            tenantId = user.tenantId;
            tenantName = user.tenant?.brandName || null;
          }
        }
      } catch {
        // Ignore expired/invalid tokens on public analytics tracking
      }
    }

    // Record visit on page navigations (skip on pure heartbeats)
    if (!isHeartbeat) {
      await PlatformVisit.create({
        sessionId,
        userId,
        tenantId,
        path,
        pageTitle: body.pageTitle ? String(body.pageTitle).slice(0, 150) : null,
        source,
        referrer,
        countryCode,
        deviceType,
        browser,
        ipAddress,
      });
    }

    // Upsert active session
    const existing = await ActiveSession.findOne({ where: { sessionId } });
    const sessionPayload = {
      userId,
      userName,
      userEmail,
      userRole,
      tenantName,
      currentPath: path,
      countryCode,
      deviceType,
      browser,
      ipAddress,
      lastSeenAt: new Date(),
    };
    if (!existing) {
      await ActiveSession.create({
        sessionId,
        source,
        ...sessionPayload,
      });
    } else {
      await existing.update({
        ...sessionPayload,
        source: existing.source === 'direct' && source !== 'direct' ? source : existing.source,
      });
    }

    res.json({ ok: true });
  } catch {
    // Never disrupt client navigation if analytics fails
    res.json({ ok: false });
  }
});

module.exports = router;
