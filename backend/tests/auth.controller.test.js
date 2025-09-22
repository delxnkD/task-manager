import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import authRoutes from '../routes/auth.js';
import { User } from '../models/user.js';
import { setupTestDatabase, cleanupTestDatabase, closeTestDatabase } from './test-db-setup.js';

describe('Authentication Endpoints Integration Tests', () => {
  let app;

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

        expect(response.body.name).toBe('John Doe');
        expect(response.body.email).toBe('john@example.com');
        expect(response.body.role).toBe('user');
        expect(response.body.id).toBeDefined();
        expect(response.body.password).toBeUndefined(); // Password should not be returned
      });

      it('should register user with admin role when specified', async () => {
        const userData = {
          name: 'Admin User',
          email: 'admin@example.com',
          password: 'password123',
          role: 'admin'
        };

        const response = await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(201);

        expect(response.body.role).toBe('admin');
      });

      it('should hash password before storing', async () => {
        const userData = {
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123'
        };

        await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(201);

        // Verify password is hashed in database
        const user = await User.findOne({ email: 'test@example.com' }).select('+password');
        expect(user.password).not.toBe('password123');
        expect(user.password).toMatch(/^\$2[aby]\$\d+\$/); // bcrypt hash pattern
      });
    });

    describe('Registration Validation (Decision Table Testing)', () => {
      it('should reject registration with missing name', async () => {
        const userData = {
          email: 'test@example.com',
          password: 'password123'
        };

        const response = await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(400);

        expect(response.body.message).toBe('name, email, password are required');
      });

      it('should reject registration with missing email', async () => {
        const userData = {
          name: 'Test User',
          password: 'password123'
        };

        const response = await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(400);

        expect(response.body.message).toBe('name, email, password are required');
      });

      it('should reject registration with missing password', async () => {
        const userData = {
          name: 'Test User',
          email: 'test@example.com'
        };

        const response = await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(400);

        expect(response.body.message).toBe('name, email, password are required');
      });

      it('should reject registration with duplicate email', async () => {
        const userData = {
          name: 'First User',
          email: 'duplicate@example.com',
          password: 'password123'
        };

        // Register first user
        await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(201);

        // Try to register second user with same email
        const duplicateUserData = {
          name: 'Second User',
          email: 'duplicate@example.com',
          password: 'password456'
        };

        const response = await request(app)
          .post('/auth/register')
          .send(duplicateUserData)
          .expect(409);

        expect(response.body.message).toBe('User already exists');
      });
    });

    describe('Input Validation (Boundary Value Analysis)', () => {
      it('should reject name shorter than 2 characters', async () => {
        const userData = {
          name: 'A',
          email: 'test@example.com',
          password: 'password123'
        };

        await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(500); // Model validation error
      });

      it('should reject password shorter than 8 characters', async () => {
        const userData = {
          name: 'Test User',
          email: 'test@example.com',
          password: '1234567'
        };

        await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(500); // Model validation error
      });

      it('should reject invalid email format', async () => {
        const userData = {
          name: 'Test User',
          email: 'invalid-email',
          password: 'password123'
        };

        await request(app)
          .post('/auth/register')
          .send(userData)
          .expect(500); // Model validation error
      });
    });
  });

  describe('User Story 2: User Authentication - POST /auth/login', () => {
    let testUser;

    beforeEach(async () => {
      // Create a test user for login tests
      testUser = await User.create({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      });
    });

    describe('Successful Login', () => {
      it('should login with valid credentials', async () => {
        const loginData = {
          email: 'test@example.com',
          password: 'password123'
        };

        const response = await request(app)
          .post('/auth/login')
          .send(loginData)
          .expect(200);

        expect(response.body.accessToken).toBeDefined();
        expect(typeof response.body.accessToken).toBe('string');
        expect(response.body.accessToken.split('.')).toHaveLength(3); // JWT has 3 parts
      });

      it('should set refresh token cookie', async () => {
        const loginData = {
          email: 'test@example.com',
          password: 'password123'
        };

        const response = await request(app)
          .post('/auth/login')
          .send(loginData)
          .expect(200);

        const cookies = response.headers['set-cookie'];
        expect(cookies).toBeDefined();
        expect(cookies.some(cookie => cookie.includes('refreshToken'))).toBe(true);
        expect(cookies.some(cookie => cookie.includes('HttpOnly'))).toBe(true);
      });

      it('should login with email in different case', async () => {
        const loginData = {
          email: 'TEST@EXAMPLE.COM',
          password: 'password123'
        };

        const response = await request(app)
          .post('/auth/login')
          .send(loginData)
          .expect(200);

        expect(response.body.accessToken).toBeDefined();
      });
    });

    describe('Login Validation (Decision Table Testing)', () => {
      it('should reject login with missing email', async () => {
        const loginData = {
          password: 'password123'
        };

        const response = await request(app)
          .post('/auth/login')
          .send(loginData)
          .expect(400);

        expect(response.body.message).toBe('email and password are required');
      });

      it('should reject login with missing password', async () => {
        const loginData = {
          email: 'test@example.com'
        };

        const response = await request(app)
          .post('/auth/login')
          .send(loginData)
          .expect(400);

        expect(response.body.message).toBe('email and password are required');
      });

      it('should reject login with non-existent email', async () => {
        const loginData = {
          email: 'nonexistent@example.com',
          password: 'password123'
        };

        const response = await request(app)
          .post('/auth/login')
          .send(loginData)
          .expect(401);

        expect(response.body.message).toBe('Invalid credentials');
      });

      it('should reject login with incorrect password', async () => {
        const loginData = {
          email: 'test@example.com',
          password: 'wrongpassword'
        };

        const response = await request(app)
          .post('/auth/login')
          .send(loginData)
          .expect(401);

        expect(response.body.message).toBe('Invalid credentials');
      });

      it('should reject login with empty password', async () => {
        const loginData = {
          email: 'test@example.com',
          password: ''
        };

        const response = await request(app)
          .post('/auth/login')
          .send(loginData)
          .expect(400);

        expect(response.body.message).toBe('email and password are required');
      });
    });

    describe('Login Security', () => {
      it('should not reveal if email exists with invalid password', async () => {
        const validEmailWrongPassword = {
          email: 'test@example.com',
          password: 'wrongpassword'
        };

        const invalidEmailResponse = await request(app)
          .post('/auth/login')
          .send({
            email: 'nonexistent@example.com',
            password: 'anypassword'
          });

        const validEmailResponse = await request(app)
          .post('/auth/login')
          .send(validEmailWrongPassword);

        // Both should return same error message for security
        expect(validEmailResponse.body.message).toBe(invalidEmailResponse.body.message);
        expect(validEmailResponse.status).toBe(invalidEmailResponse.status);
      });
    });
  });

  describe('Token Refresh - POST /auth/refresh', () => {
    let testUser;
    let refreshToken;

    beforeEach(async () => {
      // Create user and get refresh token
      testUser = await User.create({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      });

      const loginResponse = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });

      // Extract refresh token from cookie
      const cookies = loginResponse.headers['set-cookie'];
      const refreshCookie = cookies.find(cookie => cookie.includes('refreshToken'));
      refreshToken = refreshCookie.split(';')[0].split('=')[1];
    });

    describe('Successful Token Refresh', () => {
      it('should refresh access token with valid refresh token', async () => {
        const response = await request(app)
          .post('/auth/refresh')
          .set('Cookie', `refreshToken=${refreshToken}`)
          .expect(200);

        expect(response.body.accessToken).toBeDefined();
        expect(typeof response.body.accessToken).toBe('string');
        expect(response.body.accessToken.split('.')).toHaveLength(3);
      });
    });

    describe('Refresh Token Validation', () => {
      it('should reject refresh without token', async () => {
        const response = await request(app)
          .post('/auth/refresh')
          .expect(401);

        expect(response.body.message).toBe('Missing refresh token');
      });

      it('should reject invalid refresh token', async () => {
        const response = await request(app)
          .post('/auth/refresh')
          .set('Cookie', 'refreshToken=invalid-token')
          .expect(401);

        expect(response.body.message).toBe('Invalid/expired refresh');
      });
    });
  });

  describe('User Story 8: User Logout - POST /auth/logout', () => {
    it('should logout and clear refresh token cookie', async () => {
      const response = await request(app)
        .post('/auth/logout')
        .expect(200);

      expect(response.body.message).toBe('Logged out');

      // Check that refresh token cookie is cleared
      const cookies = response.headers['set-cookie'];
      if (cookies) {
        const refreshCookie = cookies.find(cookie => cookie.includes('refreshToken'));
        if (refreshCookie) {
          expect(refreshCookie).toMatch(/refreshToken=;/);
        }
      }
    });
  });

  describe('Protected Route - GET /auth/me', () => {
    let testUser;
    let accessToken;

    beforeEach(async () => {
      // Create user and get access token
      testUser = await User.create({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      });

      const loginResponse = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });

      accessToken = loginResponse.body.accessToken;
    });

    describe('Successful Protected Route Access', () => {
      it('should access protected route with valid token', async () => {
        const response = await request(app)
          .get('/auth/me')
          .set('Authorization', `Bearer ${accessToken}`)
          .expect(200);

        expect(response.body.id).toBe(testUser.id);
        expect(response.body.name).toBe('Test User');
        expect(response.body.email).toBe('test@example.com');
        expect(response.body.password).toBeUndefined();
      });
    });

    describe('Protected Route Authorization', () => {
      it('should reject access without token', async () => {
        const response = await request(app)
          .get('/auth/me')
          .expect(401);

        expect(response.body.message).toBe('Authorization required');
      });

      it('should reject access with invalid token', async () => {
        const response = await request(app)
          .get('/auth/me')
          .set('Authorization', 'Bearer invalid-token')
          .expect(401);

        expect(response.body.message).toBe('Invalid/expired token');
      });

      it('should reject access with malformed authorization header', async () => {
        const response = await request(app)
          .get('/auth/me')
          .set('Authorization', 'InvalidFormat token')
          .expect(401);

        expect(response.body.message).toBe('Authorization required');
      });

      it('should reject access with empty authorization header', async () => {
        const response = await request(app)
          .get('/auth/me')
          .set('Authorization', '')
          .expect(401);

        expect(response.body.message).toBe('Authorization required');
      });
    });
  });

  describe('Complete Authentication Flow (End-to-End)', () => {
    it('should complete full auth cycle: register → login → access protected → logout', async () => {
      // 1. Register
      const userData = {
        name: 'Flow Test User',
        email: 'flow@example.com',
        password: 'password123'
      };

      const registerResponse = await request(app)
        .post('/auth/register')
        .send(userData)
        .expect(201);

      expect(registerResponse.body.email).toBe('flow@example.com');

      // 2. Login
      const loginResponse = await request(app)
        .post('/auth/login')
        .send({
          email: 'flow@example.com',
          password: 'password123'
        })
        .expect(200);

      const accessToken = loginResponse.body.accessToken;
      expect(accessToken).toBeDefined();

      // 3. Access protected route
      const protectedResponse = await request(app)
        .get('/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(protectedResponse.body.email).toBe('flow@example.com');

      // 4. Logout
      const logoutResponse = await request(app)
        .post('/auth/logout')
        .expect(200);

      expect(logoutResponse.body.message).toBe('Logged out');
    });

    it('should handle concurrent logins for same user', async () => {
      // Create user
      await User.create({
        name: 'Concurrent User',
        email: 'concurrent@example.com',
        password: 'password123'
      });

      // Multiple concurrent logins
      const loginPromises = Array(3).fill().map(() =>
        request(app)
          .post('/auth/login')
          .send({
            email: 'concurrent@example.com',
            password: 'password123'
          })
      );

      const responses = await Promise.all(loginPromises);

      // All should succeed
      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.accessToken).toBeDefined();
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle malformed JSON in request body', async () => {
      const response = await request(app)
        .post('/auth/register')
        .set('Content-Type', 'application/json')
        .send('{ invalid json }');

      expect(response.status).toBe(400);
    });
  });
});

    expect(res.body.message).toBe('User already exists');
  });

  it('POST /auth/login -> 200 returns access token + refresh cookie', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'alice@example.com', password: 'Passw0rd!' })
      .expect(200);

    expect(typeof res.body.accessToken).toBe('string');
    const setCookie = res.headers['set-cookie'] || [];

    // refresh cookie should be set and scoped to /auth/refresh
    expect(setCookie.some((c) => /refreshToken=/u.test(c))).toBe(true);
    expect(setCookie.some((c) => /Path=\/auth\/refresh/u.test(c))).toBe(true);
  });

  it('POST /auth/login -> 401 on wrong credentials', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'alice@example.com', password: 'WRONG' })
      .expect(401);

    expect(res.body.message).toBe('Invalid credentials');
  });

  it('GET /auth/me -> 200 with valid access token', async () => {
    // First, login to get an access token
    const login = await request(app)
      .post('/auth/login')
      .send({ email: 'alice@example.com', password: 'Passw0rd!' })
      .expect(200);

    const token = login.body.accessToken;
    const me = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(me.body.email).toBe('alice@example.com');
    expect(me.body.name).toBe('Alice');
  });

  it('GET /auth/me -> 401 without token', async () => {
    const res = await request(app).get('/auth/me').expect(401);
    expect(res.body.message).toBe('No token');
  });

  it('POST /auth/refresh -> 200 issues new access token when refresh cookie is valid', async () => {
    // Use a Supertest agent to persist cookies across requests
    const agent = request.agent(app);

    // Login to set the refresh cookie on the agent
    const login = await agent
      .post('/auth/login')
      .send({ email: 'alice@example.com', password: 'Passw0rd!' })
      .expect(200);

    expect(typeof login.body.accessToken).toBe('string');

    // Now refresh using the cookie stored on the agent
    const refresh = await agent.post('/auth/refresh').expect(200);
    expect(typeof refresh.body.accessToken).toBe('string');
  });

  it('POST /auth/refresh -> 401 when missing cookie', async () => {
    const res = await request(app).post('/auth/refresh').expect(401);
    expect(res.body.message).toBe('Missing refresh token');
  });

  it('POST /auth/logout -> 200 clears refresh cookie', async () => {
    const agent = request.agent(app);

    await agent
      .post('/auth/login')
      .send({ email: 'alice@example.com', password: 'Passw0rd!' })
      .expect(200);

    const res = await agent.post('/auth/logout').expect(200);
    expect(res.body.message).toBe('Logged out');

    const setCookie = res.headers['set-cookie'] || [];
    // Look for cleared cookie (either Max-Age=0 or expired date)
    const cleared = setCookie.some(
      (c) => /refreshToken=;/u.test(c) && (/Max-Age=0/u.test(c) || /Expires=/u.test(c))
    );
    expect(cleared).toBe(true);
  });
});
