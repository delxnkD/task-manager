import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import { User } from '../models/user.js';
import { setupTestDatabase, cleanupTestDatabase, closeTestDatabase } from './test-db-setup.js';

describe('User Model Unit Tests', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await cleanupTestDatabase();
  });

  afterAll(async () => {
    await closeTestDatabase();
  });

  describe('User Story 1: User Registration Validation', () => {
    describe('Valid User Creation', () => {
      it('should create a user with valid data', async () => {
        const userData = {
          name: 'John Doe',
          email: 'john@example.com',
          password: 'password123'
        };

        const user = await User.create(userData);

        expect(user.name).toBe('John Doe');
        expect(user.email).toBe('john@example.com');
        expect(user.role).toBe('user');
        expect(user.password).not.toBe('password123'); 
        expect(user.id).toBeDefined();
      });

      it('should hash password before saving', async () => {
        const userData = {
          name: 'Jane Smith',
          email: 'jane@example.com',
          password: 'mypassword'
        };

        const user = await User.create(userData);
        const savedUser = await User.findById(user.id).select('+password');

        expect(savedUser.password).not.toBe('mypassword');
        expect(savedUser.password).toMatch(/^\$2[aby]\$\d+\$/u);
      });

      it('should set default role to "user"', async () => {
        const userData = {
          name: 'Default User',
          email: 'default@example.com',
          password: 'password123'
        };

        const user = await User.create(userData);
        expect(user.role).toBe('user');
      });

      it('should allow admin role when specified', async () => {
        const userData = {
          name: 'Admin User',
          email: 'admin@example.com',
          password: 'password123',
          role: 'admin'
        };

        const user = await User.create(userData);
        expect(user.role).toBe('admin');
      });
    });

    describe('Name Validation (Boundary Value Analysis)', () => {
      it('should reject name with 1 character (below minimum)', async () => {
        const userData = {
          name: 'A',
          email: 'test@example.com',
          password: 'password123'
        };

        await expect(User.create(userData)).rejects.toThrow();
      });

      it('should accept name with 2 characters (minimum boundary)', async () => {
        const userData = {
          name: 'AB',
          email: 'test@example.com',
          password: 'password123'
        };

        const user = await User.create(userData);
        expect(user.name).toBe('AB');
      });

      it('should accept name with 50 characters (maximum boundary)', async () => {
        const userData = {
          name: 'A'.repeat(50),
          email: 'test@example.com',
          password: 'password123'
        };

        const user = await User.create(userData);
        expect(user.name).toBe('A'.repeat(50));
      });

      it('should reject name with 51 characters (above maximum)', async () => {
        const userData = {
          name: 'A'.repeat(51),
          email: 'test@example.com',
          password: 'password123'
        };

        await expect(User.create(userData)).rejects.toThrow();
      });

      it('should trim whitespace from name', async () => {
        const userData = {
          name: '  John Doe  ',
          email: 'test@example.com',
          password: 'password123'
        };

        const user = await User.create(userData);
        expect(user.name).toBe('John Doe');
      });
    });

    describe('Email Validation (Equivalence Partitioning)', () => {
      it('should accept valid email formats', async () => {
        const validEmails = [
          'user@example.com',
          'test.email@domain.org',
          'name+tag@company.co.uk',
          'numbers123@test.net'
        ];

        for (const email of validEmails) {
          const userData = {
            name: 'Test User',
            email: email,
            password: 'password123'
          };

          const user = await User.create(userData);
          expect(user.email).toBe(email.toLowerCase());
          
          // Clean up for next iteration
          await User.findByIdAndDelete(user.id);
        }
      });

      it('should reject invalid email formats', async () => {
        const invalidEmails = [
          'notanemail',
          '@domain.com',
          'user@',
          'user.domain.com',
          'user@domain',
          ''
        ];

        for (const email of invalidEmails) {
          const userData = {
            name: 'Test User',
            email: email,
            password: 'password123'
          };

          await expect(User.create(userData)).rejects.toThrow();
        }
      });

      it('should convert email to lowercase', async () => {
        const userData = {
          name: 'Test User',
          email: 'USER@EXAMPLE.COM',
          password: 'password123'
        };

        const user = await User.create(userData);
        expect(user.email).toBe('user@example.com');
      });

      it('should enforce unique email addresses', async () => {
        const userData1 = {
          name: 'User One',
          email: 'same@example.com',
          password: 'password123'
        };

        const userData2 = {
          name: 'User Two',
          email: 'same@example.com',
          password: 'password456'
        };

        await User.create(userData1);
        await expect(User.create(userData2)).rejects.toThrow();
      });
    });

    describe('Password Validation (Boundary Value Analysis)', () => {
      it('should reject password with 7 characters (below minimum)', async () => {
        const userData = {
          name: 'Test User',
          email: 'test@example.com',
          password: '1234567'
        };

        await expect(User.create(userData)).rejects.toThrow();
      });

      it('should accept password with 8 characters (minimum boundary)', async () => {
        const userData = {
          name: 'Test User',
          email: 'test@example.com',
          password: '12345678'
        };

        const user = await User.create(userData);
        expect(user.id).toBeDefined();
      });

      it('should accept long passwords', async () => {
        const userData = {
          name: 'Test User',
          email: 'test@example.com',
          password: 'a'.repeat(100)
        };

        const user = await User.create(userData);
        expect(user.id).toBeDefined();
      });
    });

    describe('Required Fields Validation', () => {
      it('should require name field', async () => {
        const userData = {
          email: 'test@example.com',
          password: 'password123'
        };

        await expect(User.create(userData)).rejects.toThrow();
      });

      it('should require email field', async () => {
        const userData = {
          name: 'Test User',
          password: 'password123'
        };

        await expect(User.create(userData)).rejects.toThrow();
      });

      it('should require password field', async () => {
        const userData = {
          name: 'Test User',
          email: 'test@example.com'
        };

        await expect(User.create(userData)).rejects.toThrow();
      });
    });
  });

  describe('User Methods', () => {
    let testUser;

    beforeEach(async () => {
      testUser = await User.create({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      });
    });

    describe('comparePassword method', () => {
      it('should return true for correct password', async () => {
        const user = await User.findById(testUser.id).select('+password');
        const isMatch = await user.comparePassword('password123');
        expect(isMatch).toBe(true);
      });

      it('should return false for incorrect password', async () => {
        const user = await User.findById(testUser.id).select('+password');
        const isMatch = await user.comparePassword('wrongpassword');
        expect(isMatch).toBe(false);
      });

      it('should handle empty password', async () => {
        const user = await User.findById(testUser.id).select('+password');
        const isMatch = await user.comparePassword('');
        expect(isMatch).toBe(false);
      });
    });

    describe('toJSON transformation', () => {
      it('should exclude password from JSON output', () => {
        const json = testUser.toJSON();
        expect(json.password).toBeUndefined();
      });

      it('should transform _id to id', () => {
        const json = testUser.toJSON();
        expect(json.id).toBeDefined();
        expect(json._id).toBeUndefined();
      });

      it('should include all other fields', () => {
        const json = testUser.toJSON();
        expect(json.name).toBeDefined();
        expect(json.email).toBeDefined();
        expect(json.role).toBeDefined();
        expect(json.createdAt).toBeDefined();
        expect(json.updatedAt).toBeDefined();
      });
    });

    describe('build static method', () => {
      it('should create new user instance with build method', () => {
        const userData = {
          name: 'Built User',
          email: 'built@example.com',
          password: 'password123'
        };

        const user = User.build(userData);
        expect(user.name).toBe('Built User');
        expect(user.email).toBe('built@example.com');
        expect(user.isNew).toBe(true);
      });
    });
  });

  describe('Timestamps', () => {
    it('should automatically add createdAt and updatedAt', async () => {
      const userData = {
        name: 'Timestamp User',
        email: 'timestamp@example.com',
        password: 'password123'
      };

      const user = await User.create(userData);
      expect(user.createdAt).toBeInstanceOf(Date);
      expect(user.updatedAt).toBeInstanceOf(Date);
    });

    it('should update updatedAt when user is modified', async () => {
      const user = await User.create({
        name: 'Original Name',
        email: 'update@example.com',
        password: 'password123'
      });

      const originalUpdatedAt = user.updatedAt;
      
      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));
      
      user.name = 'Updated Name';
      await user.save();

      expect(user.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });
});