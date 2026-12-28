require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const router = require('./router');
const formatContent = require('./formatContent');
const postToPlatform = require('./postToPlatform');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const allowedOrigins = new Set(
  (process.env.CORS_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean)
);

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => callback(null, Boolean(origin && allowedOrigins.has(origin))),
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204
}));

const webhookLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests' }
});

function requireWebhookSecret(req, res, next) {
  const secret = process.env.WEBHOOK_SECRET;
  const authorization = req.get('authorization') || '';
  const match = /^Bearer ([^\s]+)$/.exec(authorization);

  if (!secret || Buffer.byteLength(secret) < 32) {
    return res.status(503).json({ error: 'Webhook authentication is not configured' });
  }
  if (!match) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const supplied = Buffer.from(match[1]);
  const expected = Buffer.from(secret);
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  next();
}

app.use('/webhook/journal', webhookLimiter, requireWebhookSecret);
app.use(express.json({ limit: '16kb', strict: true }));

app.post('/webhook/journal', async (req, res) => {
  try {
    const body = req.body;
    if (!body || Array.isArray(body) || typeof body !== 'object') {
      return res.status(400).json({ error: 'Request body must be a JSON object' });
    }

    const { content, archetype } = body;
    if (typeof content !== 'string' || !content.trim() || content.length > 5000 ||
        typeof archetype !== 'string' || archetype.length > 64) {
      return res.status(400).json({ error: 'Valid content and archetype are required' });
    }

    const route = router.getRoute(archetype);
    if (!route) {
      return res.status(400).json({ error: 'Unknown archetype' });
    }

    const formattedContent = await formatContent.format(content, route.platform, route);
    const result = await postToPlatform.post(formattedContent, route);

    if (!result || !result.success) {
      return res.status(502).json({ error: 'Failed to publish content' });
    }

    return res.json({
      success: true,
      message: 'Content processed and posted successfully',
      platform: route.platform,
      postId: result.postId || null,
      url: result.url || null
    });

  } catch {
    console.error('Failed to process journal webhook');
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    service: 'warp-coding-app-backend'
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body too large' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  console.error('Failed to handle request');
  return res.status(500).json({ error: 'Internal server error' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;