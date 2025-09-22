import { describe, it, expect } from 'vitest';

// Utility function tests for the Task Manager application
describe('Task Manager Utility Functions', () => {
  // Task status validation utility
  const isValidStatus = (status) => {
    const validStatuses = ['open', 'in progress', 'done'];
    return validStatuses.includes(status);
  };

  // Task title sanitization utility
  const sanitizeTaskTitle = (title) => {
    if (typeof title !== 'string') {
      return '';
    }
    return title.trim().substring(0, 100);
  };

  // Task priority calculation utility
  const calculateTaskPriority = (task) => {
    const priorityWeights = {
      'open': 1,
      'in progress': 2,
      'done': 0
    };
    return priorityWeights[task.status] || 0;
  };

  // Task validation utility
  const validateTaskData = (taskData) => {
    const errors = [];
    
    if (!taskData.title || taskData.title.trim().length === 0) {
      errors.push('Title is required');
    }
    
    if (taskData.title && taskData.title.length > 100) {
      errors.push('Title must be 100 characters or less');
    }
    
    if (taskData.status && !isValidStatus(taskData.status)) {
      errors.push('Invalid status value');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  };

  describe('Status Validation', () => {
    it('should validate correct status values', () => {
      expect(isValidStatus('open')).toBe(true);
      expect(isValidStatus('in progress')).toBe(true);
      expect(isValidStatus('done')).toBe(true);
    });

    it('should reject invalid status values', () => {
      expect(isValidStatus('invalid')).toBe(false);
      expect(isValidStatus('pending')).toBe(false);
      expect(isValidStatus('')).toBe(false);
      expect(isValidStatus(null)).toBe(false);
    });
  });

  describe('Title Sanitization', () => {
    it('should trim whitespace from titles', () => {
      expect(sanitizeTaskTitle('  Test Task  ')).toBe('Test Task');
      expect(sanitizeTaskTitle('\n\tTask\n\t')).toBe('Task');
    });

    it('should truncate long titles', () => {
      const longTitle = 'A'.repeat(150);
      const sanitized = sanitizeTaskTitle(longTitle);
      expect(sanitized.length).toBe(100);
      expect(sanitized).toBe('A'.repeat(100));
    });

    it('should handle invalid input types', () => {
      expect(sanitizeTaskTitle(null)).toBe('');
      expect(sanitizeTaskTitle('')).toBe('');
      expect(sanitizeTaskTitle(123)).toBe('');
      expect(sanitizeTaskTitle({})).toBe('');
    });
  });

  describe('Priority Calculation', () => {
    it('should calculate correct priorities for different statuses', () => {
      expect(calculateTaskPriority({ status: 'open' })).toBe(1);
      expect(calculateTaskPriority({ status: 'in progress' })).toBe(2);
      expect(calculateTaskPriority({ status: 'done' })).toBe(0);
    });

    it('should handle invalid status with default priority', () => {
      expect(calculateTaskPriority({ status: 'invalid' })).toBe(0);
      expect(calculateTaskPriority({})).toBe(0);
    });
  });

  describe('Task Data Validation', () => {
    it('should validate complete valid task data', () => {
      const validTask = {
        title: 'Valid Task',
        description: 'A valid description',
        status: 'open'
      };

      const result = validateTaskData(validTask);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject task with empty title', () => {
      const invalidTask = {
        title: '',
        status: 'open'
      };

      const result = validateTaskData(invalidTask);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Title is required');
    });

    it('should reject task with long title', () => {
      const invalidTask = {
        title: 'A'.repeat(150),
        status: 'open'
      };

      const result = validateTaskData(invalidTask);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Title must be 100 characters or less');
    });

    it('should reject task with invalid status', () => {
      const invalidTask = {
        title: 'Valid Title',
        status: 'invalid-status'
      };

      const result = validateTaskData(invalidTask);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid status value');
    });

    it('should collect multiple validation errors', () => {
      const invalidTask = {
        title: '',
        status: 'invalid'
      };

      const result = validateTaskData(invalidTask);
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(2);
      expect(result.errors).toContain('Title is required');
      expect(result.errors).toContain('Invalid status value');
    });
  });
});