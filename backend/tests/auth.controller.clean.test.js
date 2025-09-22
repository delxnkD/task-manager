import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import authRoutes from '../routes/auth.js';
import { User } from '../models/user.js';
import { setupTestDatabase, cleanupTestDatabase, closeTestDatabase } from './test-db-setup.js';

describe('Authentication Endpoints Integration Tests', () => {
  let app = null;

  beforeAll(async () => {
    // Setup Express app for testing
    app = express();
    app.use(cors());
    app.use(express.json());
    app.use(cookieParser());
    app.use('/auth', authRoutes);
    
    // Ensure secrets exist for signing/verifying JWTs
    process.env.JWT_ACCESS_SECRET ||= 'test-access-secret';
    process.env.JWT_REFRESH_SECRET ||= 'test-refresh-secret';

    // Connect to test database
    await setupTestDatabase();
  });

  beforeEach(async () => {
    // Clear test data before each test
    await cleanupTestDatabase();
  });

  afterAll(async () => {
    // Close database connection after all tests
    await closeTestDatabase();
  });

  describe('User Story 1: User Registration - POST /auth/register', () => {
    describe('Successful Registration', () => {
      it('should register a new user with valid data', async () => {
        const userData = {
          name: 'John Doe',
          email: 'john@example.com',
          password: 'password123'
        };

        const response = await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(201);

        expect(response.body.message).toBe('Registration successful');
        expect(response.body.user.name).toBe('John Doe');
        expect(response.body.user.email).toBe('john@example.com');
        expect(response.body.user.role).toBe('user');
        expect(response.body.password).toBeUndefined();

        // Verify user was saved to database
        const savedUser = await User.findOne({ email: 'john@example.com' });
        expect(savedUser).toBeTruthy();
        expect(savedUser.name).toBe('John Doe');
        expect(savedUser.password).not.toBe('password123');
      });

      it('should hash the password before saving', async () => {
        const userData = {
          name: 'Jane Smith',
          email: 'jane@example.com',
          password: 'mypassword'
        };

        await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(201);

        const user = await User.findOne({ email: 'jane@example.com' }).select('+password');
        expect(user.password).not.toBe('mypassword');
        expect(user.password).toMatch(/^\$2[aby]\$\d+\$/u);
      });
    });

    describe('Registration Validation', () => {
      it('should reject registration with missing name', async () => {
        const userData = {
          email: 'test@example.com',
          password: 'password123'
        };

        const response = await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(500);

        expect(response.body.message).toContain('User validation failed');
      });

      it('should reject registration with missing email', async () => {
        const userData = {
          name: 'Test User',
          password: 'password123'
        };

        const response = await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(500);

        expect(response.body.message).toContain('User validation failed');
      });

      it('should reject registration with missing password', async () => {
        const userData = {
          name: 'Test User',
          email: 'test@example.com'
        };

        const response = await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(500);

        expect(response.body.message).toContain('User validation failed');
      });

      it('should reject duplicate email registration', async () => {
        const userData = {
          name: 'First User',
          email: 'duplicate@example.com',
          password: 'password123'
        };

        // First registration
        await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(201);

        // Attempt duplicate registration
        const duplicateData = {
          name: 'Second User',
          email: 'duplicate@example.com',
          password: 'differentpassword'
        };

        const response = await request(app)
          .post('/auth/register')
          .send(duplicateData)
          .expect(400);

        expect(response.body.message).toBe('User already exists');
      });
    });
  });

  describe('User Story 2: User Login - POST /auth/login', () => {
    beforeEach(async () => {
      // Create a test user for login tests
      await User.create({
        name: 'Alice Test',
        email: 'alice@example.com',
        password: 'Passw0rd!'
      });
    });

    it('should login with valid credentials', async () => {
      const loginData = {
        email: 'alice@example.com',
        password: 'Passw0rd!'
      };

      const response = await request(app)
        .post('/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body.accessToken).toBeDefined();
      expect(typeof response.body.accessToken).toBe('string');
      expect(response.body.accessToken.split('.')).toHaveLength(3);

      // Check for refresh token cookie
      const setCookie = response.headers['set-cookie'] || [];
      const hasRefreshToken = setCookie.some(cookie => cookie.includes('refreshToken='));
      expect(hasRefreshToken).toBe(true);
    });

    it('should reject login with invalid email', async () => {
      const loginData = {
        email: 'nonexistent@example.com',
        password: 'Passw0rd!'
      };

      const response = await request(app)
        .post('/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.message).toBe('Invalid credentials');
    });

    it('should reject login with invalid password', async () => {
      const loginData = {
        email: 'alice@example.com',
        password: 'wrongpassword'
      };

      const response = await request(app)
        .post('/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.message).toBe('Invalid credentials');
    });
  });

  describe('User Authentication - GET /auth/me', () => {
    let authToken = null;

    beforeEach(async () => {
      // Create and login a test user
      await User.create({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      });

      const loginResponse = await request(app)
        .post('/auth/login')
        .send({ email: 'test@example.com', password: 'password123' });

      authToken = loginResponse.body.accessToken;
    });

    it('should return user data with valid token', async () => {
      const response = await request(app)
        .get('/auth/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.email).toBe('test@example.com');
      expect(response.body.name).toBe('Test User');
      expect(response.body.password).toBeUndefined();
    });

    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/auth/me')
        .expect(401);

      expect(response.body.message).toBe('Access denied. No token provided.');
    });

    it('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.message).toBe('Invalid token.');
    });
  });

  describe('User Logout - POST /auth/logout', () => {
    it('should clear refresh token cookie on logout', async () => {
      // Create and login a test user
      await User.create({
        name: 'Logout User',
        email: 'logout@example.com',
        password: 'password123'
      });

      await request(app)
        .post('/auth/login')
        .send({ email: 'logout@example.com', password: 'password123' });

      const response = await request(app)
        .post('/auth/logout')
        .expect(200);

      expect(response.body.message).toBe('Logged out successfully');

      // Check that refresh token cookie is cleared
      const setCookie = response.headers['set-cookie'] || [];
      const cleared = setCookie.some(
        cookie => /refreshToken=;/u.test(cookie) && (/Max-Age=0/u.test(cookie) || /Expires=/u.test(cookie))
      );
      expect(cleared).toBe(true);
    });
  });
});