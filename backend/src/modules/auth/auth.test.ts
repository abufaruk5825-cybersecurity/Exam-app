import request from 'supertest';
import { app } from '../../app';

describe('Auth Routes', () => {
  describe('POST /api/v1/auth/register', () => {
    it('should return 422 when body is missing required fields', async () => {
      const res = await request(app).post('/api/v1/auth/register').send({});
      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it('should return 422 for invalid email', async () => {
      const res = await request(app).post('/api/v1/auth/register').send({
        firstName: 'Test',
        lastName:  'User',
        email:     'not-an-email',
        password:  'Password1',
      });
      expect(res.status).toBe(422);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should return 422 when credentials are missing', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({});
      expect(res.status).toBe(422);
    });

    it('should return 401 for wrong credentials', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email:    'nobody@oems.com',
        password: 'WrongPass1',
      });
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    it('should return 401 when no token provided', async () => {
      const res = await request(app).get('/api/v1/auth/me');
      expect(res.status).toBe(401);
    });
  });

  describe('GET /health', () => {
    it('should return 200 with status ok', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    });
  });
});

