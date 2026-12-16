const express = require('express');
const cors = require('cors');
const crypto = require('node:crypto');
const { rateLimit } = require('express-rate-limit');

function createApp(Url) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  const shortenLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      error: 'Too many requests. Please try again later.'
    }
  });

  app.post('/api/shorten', shortenLimiter, async (req, res) => {
    try {
      const { originalUrl } = req.body || {};

      if (typeof originalUrl !== 'string') {
        return res.status(400).json({
          error: 'A valid originalUrl is required'
        });
      }

      let parsedUrl;

      try {
        parsedUrl = new URL(originalUrl);
      } catch {
        return res.status(400).json({
          error: 'Invalid URL'
        });
      }

      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        return res.status(400).json({
          error: 'Only HTTP and HTTPS URLs are supported'
        });
      }

      let savedUrl;

      for (let attempt = 0; attempt < 5; attempt++) {
        const shortCode = crypto.randomBytes(6).toString('hex');

        try {
          savedUrl = await Url.create({
            originalUrl: parsedUrl.href,
            shortCode
          });

          break;
        } catch (error) {
          if (error.code !== 11000 || attempt === 4) {
            throw error;
          }
        }
      }

      const baseUrl = (
        process.env.BASE_URL || 'http://localhost:5000'
      ).replace(/\/$/, '');

      return res.status(201).json({
        originalUrl: savedUrl.originalUrl,
        shortCode: savedUrl.shortCode,
        shortUrl: `${baseUrl}/${savedUrl.shortCode}`
      });

    } catch (error) {
      console.error('URL shortening failed:', error.message);

      return res.status(500).json({
        error: 'Unable to shorten URL'
      });
    }
  });

  app.get('/api/urls/:shortCode/stats', async (req, res) => {
    try {
      const url = await Url.findOne({
        shortCode: req.params.shortCode
      });

      if (!url) {
        return res.status(404).json({
          error: 'Short URL not found'
        });
      }

      return res.status(200).json({
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        clicks: url.clicks,
        lastAccessedAt: url.lastAccessedAt,
        createdAt: url.createdAt
      });

    } catch (error) {
      return res.status(500).json({
        error: 'Unable to retrieve URL analytics'
      });
    }
  });

  app.get('/', (req, res) => {
    res.send('API is running smoothly.');
  });

  app.get('/:shortCode', async (req, res) => {
    try {
      const url = await Url.findOne({
        shortCode: req.params.shortCode
      });

      if (!url) {
        return res.status(404).json({
          error: 'Short URL not found'
        });
      }

      await Url.updateOne(
        { _id: url._id },
        {
          $inc: { clicks: 1 },
          $set: { lastAccessedAt: new Date() }
        }
      );

      return res.redirect(302, url.originalUrl);

    } catch (error) {
      return res.status(500).json({
        error: 'Unable to redirect URL'
      });
    }
  });

  return app;
}

module.exports = createApp;