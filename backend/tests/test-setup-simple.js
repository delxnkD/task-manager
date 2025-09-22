// Simple test setup without MongoDB Memory Server
import { vi } from 'vitest';

// Mock mongoose for tests that don't need real database
export const mockMongoose = () => ({
  connect: vi.fn().mockResolvedValue({}),
  disconnect: vi.fn().mockResolvedValue({}),
  connection: {
    dropDatabase: vi.fn().mockResolvedValue({}),
  },
});

// Export for tests that need basic setup
export const setupBasicTests = () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
};