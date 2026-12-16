import {
  describe,
  it,
  expect,
  beforeEach,
  vi
} from 'vitest';

import request from 'supertest';
import createApp from '../app.js';

describe('URL Shortener API', () => {
  let app;
  let Url;

  beforeEach(() => {
    Url = {
      create: vi.fn(),
      findOne: vi.fn(),
      updateOne: vi.fn()
    };

    app = createApp(Url);
  });

  // ==========================================
  // URL SHORTENING
  // ==========================================

  describe('POST /api/shorten', () => {

    it('returns 201 for a valid URL', async () => {
      Url.create.mockImplementation(async (data) => data);

      const response = await request(app)
        .post('/api/shorten')
        .send({
          originalUrl: 'https://www.google.com'
        });

      expect(response.status).toBe(201);

      expect(response.body).toEqual({
        originalUrl: 'https://www.google.com/',
        shortCode: expect.stringMatching(/^[a-f0-9]{12}$/),
        shortUrl: expect.any(String)
      });

      expect(response.body.shortUrl)
        .toContain(response.body.shortCode);

      expect(Url.create).toHaveBeenCalledOnce();
    });

    it('returns 400 when URL is missing', async () => {
      const response = await request(app)
        .post('/api/shorten')
        .send({});

      expect(response.status).toBe(400);
      expect(Url.create).not.toHaveBeenCalled();
    });

    it('returns 400 for an invalid URL', async () => {
      const response = await request(app)
        .post('/api/shorten')
        .send({
          originalUrl: 'not-a-url'
        });

      expect(response.status).toBe(400);
      expect(Url.create).not.toHaveBeenCalled();
    });

    it('rejects unsupported URL protocols', async () => {
      const response = await request(app)
        .post('/api/shorten')
        .send({
          originalUrl: 'javascript:alert(1)'
        });

      expect(response.status).toBe(400);
      expect(Url.create).not.toHaveBeenCalled();
    });

    it('rejects FTP URLs', async () => {
      const response = await request(app)
        .post('/api/shorten')
        .send({
          originalUrl: 'ftp://example.com/file'
        });

      expect(response.status).toBe(400);
      expect(Url.create).not.toHaveBeenCalled();
    });

    it('returns 500 when MongoDB fails', async () => {
      Url.create.mockRejectedValue(
        new Error('Database unavailable')
      );

      const response = await request(app)
        .post('/api/shorten')
        .send({
          originalUrl: 'https://example.com'
        });

      expect(response.status).toBe(500);

      expect(response.body).toHaveProperty('error');
    });

    it('retries when a short-code collision occurs', async () => {
      Url.create
        .mockRejectedValueOnce(
          Object.assign(new Error('Duplicate key'), {
            code: 11000
          })
        )
        .mockImplementationOnce(async (data) => data);

      const response = await request(app)
        .post('/api/shorten')
        .send({
          originalUrl: 'https://example.com'
        });

      expect(response.status).toBe(201);
      expect(Url.create).toHaveBeenCalledTimes(2);

      const firstCode =
        Url.create.mock.calls[0][0].shortCode;

      const secondCode =
        Url.create.mock.calls[1][0].shortCode;

      expect(firstCode).not.toBe(secondCode);
    });

    it('returns 500 after five failed collision attempts', async () => {
      Url.create.mockRejectedValue(
        Object.assign(new Error('Duplicate key'), {
          code: 11000
        })
      );

      const response = await request(app)
        .post('/api/shorten')
        .send({
          originalUrl: 'https://example.com'
        });

      expect(response.status).toBe(500);
      expect(Url.create).toHaveBeenCalledTimes(5);
    });

  });

  // ==========================================
  // REDIRECTION
  // ==========================================

  describe('GET /:shortCode', () => {

    it('redirects to the original URL', async () => {
      Url.findOne.mockResolvedValue({
        _id: 'url-1',
        originalUrl: 'https://example.com/',
        shortCode: 'abc123',
        clicks: 0
      });

      Url.updateOne.mockResolvedValue({
        modifiedCount: 1
      });

      const response = await request(app)
        .get('/abc123');

      expect(response.status).toBe(302);

      expect(response.headers.location)
        .toBe('https://example.com/');

      expect(Url.updateOne).toHaveBeenCalledWith(
        { _id: 'url-1' },
        {
          $inc: { clicks: 1 },
          $set: {
            lastAccessedAt: expect.any(Date)
          }
        }
      );
    });

    it('returns 404 for an unknown short code', async () => {
      Url.findOne.mockResolvedValue(null);

      const response = await request(app)
        .get('/unknown123');

      expect(response.status).toBe(404);
      expect(Url.updateOne).not.toHaveBeenCalled();
    });

    it('returns 500 when redirect database lookup fails', async () => {
      Url.findOne.mockRejectedValue(
        new Error('Database unavailable')
      );

      const response = await request(app)
        .get('/abc123');

      expect(response.status).toBe(500);
    });

  });

  // ==========================================
  // ANALYTICS
  // ==========================================

  describe('GET /api/urls/:shortCode/stats', () => {

    it('returns URL analytics', async () => {
      Url.findOne.mockResolvedValue({
        originalUrl: 'https://example.com/',
        shortCode: 'abc123',
        clicks: 5,
        lastAccessedAt: new Date('2026-12-15T10:00:00Z'),
        createdAt: new Date('2026-12-14T10:00:00Z')
      });

      const response = await request(app)
        .get('/api/urls/abc123/stats');

      expect(response.status).toBe(200);
      expect(response.body.clicks).toBe(5);
      expect(response.body.shortCode).toBe('abc123');

      expect(response.body.lastAccessedAt)
        .toBe('2026-12-15T10:00:00.000Z');
    });

    it('returns 404 for unknown URL analytics', async () => {
      Url.findOne.mockResolvedValue(null);

      const response = await request(app)
        .get('/api/urls/unknown/stats');

      expect(response.status).toBe(404);
    });

    it('returns 500 when analytics database lookup fails', async () => {
      Url.findOne.mockRejectedValue(
        new Error('Database unavailable')
      );

      const response = await request(app)
        .get('/api/urls/abc123/stats');

      expect(response.status).toBe(500);
    });

  });

  // ==========================================
  // RATE LIMITING
  // ==========================================

  describe('Rate Limiting', () => {

    it('returns 429 after exceeding 30 shortening requests', async () => {
      Url.create.mockImplementation(async (data) => data);

      for (let i = 0; i < 30; i++) {
        const response = await request(app)
          .post('/api/shorten')
          .send({
            originalUrl: `https://example.com/page-${i}`
          });

        expect(response.status).toBe(201);
      }

      const blockedResponse = await request(app)
        .post('/api/shorten')
        .send({
          originalUrl: 'https://example.com/blocked'
        });

      expect(blockedResponse.status).toBe(429);

      expect(blockedResponse.body).toHaveProperty('error');

      expect(Url.create).toHaveBeenCalledTimes(30);
    });

  });

  // ==========================================
  // HEALTH CHECK
  // ==========================================

  describe('GET /', () => {

    it('returns 200 for the health endpoint', async () => {
      const response = await request(app).get('/');

      expect(response.status).toBe(200);

      expect(response.text)
        .toBe('API is running smoothly.');
    });

  });

});