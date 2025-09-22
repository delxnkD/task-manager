import { describe, it, expect, beforeEach, beforeAll, afterAll } from 'vitest';
import { Task } from '../models/task.js';
import { setupTestDatabase, cleanupTestDatabase, closeTestDatabase } from './test-db-setup.js';

describe('Task Model Unit Tests', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await cleanupTestDatabase();
  });

  afterAll(async () => {
    await closeTestDatabase();
  });

  describe('User Story 3: Task Creation Validation', () => {
    describe('Valid Task Creation', () => {
      it('should create a task with valid data', async () => {
        const taskData = {
          title: 'Test Task',
          description: 'This is a test task description'
        };

        const task = await Task.create(taskData);

        expect(task.title).toBe('Test Task');
        expect(task.description).toBe('This is a test task description');
        expect(task.status).toBe('open');
        expect(task.id).toBeDefined();
      });

      it('should create task with only title (description optional)', async () => {
        const taskData = {
          title: 'Title Only Task'
        };

        const task = await Task.create(taskData);

        expect(task.title).toBe('Title Only Task');
        expect(task.description).toBeUndefined();
        expect(task.status).toBe('open');
      });

      it('should set default status to "open"', async () => {
        const taskData = {
          title: 'Default Status Task',
          description: 'Testing default status'
        };

        const task = await Task.create(taskData);
        expect(task.status).toBe('open');
      });

      it('should allow custom status when specified', async () => {
        const taskData = {
          title: 'Custom Status Task',
          description: 'Testing custom status',
          status: 'in progress'
        };

        const task = await Task.create(taskData);
        expect(task.status).toBe('in progress');
      });
    });

    describe('Title Validation (Boundary Value Analysis)', () => {
      it('should require title field', async () => {
        const taskData = {
          description: 'Task without title'
        };

        await expect(Task.create(taskData)).rejects.toThrow();
      });

      it('should reject empty title', async () => {
        const taskData = {
          title: '',
          description: 'Empty title task'
        };

        await expect(Task.create(taskData)).rejects.toThrow();
      });

      it('should accept minimum length title', async () => {
        const taskData = {
          title: 'A',
          description: 'Single character title'
        };

        const task = await Task.create(taskData);
        expect(task.title).toBe('A');
      });

      it('should accept long titles', async () => {
        const longTitle = 'A'.repeat(200);
        const taskData = {
          title: longTitle,
          description: 'Long title task'
        };

        const task = await Task.create(taskData);
        expect(task.title).toBe(longTitle);
      });
    });

    describe('Status Validation (Equivalence Partitioning)', () => {
      it('should accept valid status values', async () => {
        const validStatuses = ['open', 'in progress', 'done'];

        for (const status of validStatuses) {
          const taskData = {
            title: `Task with ${status} status`,
            description: `Testing ${status} status`,
            status: status
          };

          const task = await Task.create(taskData);
          expect(task.status).toBe(status);
          
          // Clean up for next iteration
          await Task.findByIdAndDelete(task.id);
        }
      });

      it('should reject invalid status values', async () => {
        const invalidStatuses = ['pending', 'completed', 'closed', 'active', ''];

        for (const status of invalidStatuses) {
          const taskData = {
            title: 'Test Task',
            description: 'Testing invalid status',
            status: status
          };

          await expect(Task.create(taskData)).rejects.toThrow();
        }
      });

      it('should be case-sensitive for status values', async () => {
        const taskData = {
          title: 'Case Test Task',
          description: 'Testing case sensitivity',
          status: 'OPEN' // uppercase should be invalid
        };

        await expect(Task.create(taskData)).rejects.toThrow();
      });
    });

    describe('Description Field', () => {
      it('should allow empty description', async () => {
        const taskData = {
          title: 'No Description Task'
        };

        const task = await Task.create(taskData);
        expect(task.description).toBeUndefined();
      });

      it('should accept long descriptions', async () => {
        const longDescription = 'This is a very long description. '.repeat(50);
        const taskData = {
          title: 'Long Description Task',
          description: longDescription
        };

        const task = await Task.create(taskData);
        expect(task.description).toBe(longDescription);
      });

      it('should accept special characters in description', async () => {
        const specialDescription = 'Task with special chars: !@#$%^&*(){}[]|";:.,<>?';
        const taskData = {
          title: 'Special Chars Task',
          description: specialDescription
        };

        const task = await Task.create(taskData);
        expect(task.description).toBe(specialDescription);
      });
    });
  });

  describe('User Story 5: Task Status Updates', () => {
    let testTask;

    beforeEach(async () => {
      testTask = await Task.create({
        title: 'Test Task for Updates',
        description: 'This task will be updated',
        status: 'open'
      });
    });

    describe('Status Transition Testing', () => {
      it('should update from open to in progress', async () => {
        testTask.status = 'in progress';
        const updatedTask = await testTask.save();
        
        expect(updatedTask.status).toBe('in progress');
      });

      it('should update from in progress to done', async () => {
        testTask.status = 'in progress';
        await testTask.save();
        
        testTask.status = 'done';
        const updatedTask = await testTask.save();
        
        expect(updatedTask.status).toBe('done');
      });

      it('should allow status to go backwards (done to open)', async () => {
        testTask.status = 'done';
        await testTask.save();
        
        testTask.status = 'open';
        const updatedTask = await testTask.save();
        
        expect(updatedTask.status).toBe('open');
      });

      it('should maintain all possible status transitions', async () => {
        const transitions = [
          ['open', 'in progress'],
          ['in progress', 'done'],
          ['done', 'open'],
          ['open', 'done'], // direct transition
          ['done', 'in progress'] // backward transition
        ];

        for (const [from, to] of transitions) {
          testTask.status = from;
          await testTask.save();
          
          testTask.status = to;
          const updatedTask = await testTask.save();
          
          expect(updatedTask.status).toBe(to);
        }
      });
    });
  });

  describe('User Story 6: Task Editing', () => {
    let testTask;

    beforeEach(async () => {
      testTask = await Task.create({
        title: 'Original Title',
        description: 'Original description',
        status: 'open'
      });
    });

    describe('Task Update Operations', () => {
      it('should update task title', async () => {
        testTask.title = 'Updated Title';
        const updatedTask = await testTask.save();
        
        expect(updatedTask.title).toBe('Updated Title');
        expect(updatedTask.description).toBe('Original description');
        expect(updatedTask.status).toBe('open');
      });

      it('should update task description', async () => {
        testTask.description = 'Updated description';
        const updatedTask = await testTask.save();
        
        expect(updatedTask.title).toBe('Original Title');
        expect(updatedTask.description).toBe('Updated description');
        expect(updatedTask.status).toBe('open');
      });

      it('should update multiple fields simultaneously', async () => {
        testTask.title = 'New Title';
        testTask.description = 'New description';
        testTask.status = 'in progress';
        
        const updatedTask = await testTask.save();
        
        expect(updatedTask.title).toBe('New Title');
        expect(updatedTask.description).toBe('New description');
        expect(updatedTask.status).toBe('in progress');
      });

      it('should clear description when set to undefined', async () => {
        testTask.description = undefined;
        const updatedTask = await testTask.save();
        
        expect(updatedTask.description).toBeUndefined();
      });

      it('should validate updated fields', async () => {
        // Try to update with invalid status
        testTask.status = 'invalid-status';
        
        await expect(testTask.save()).rejects.toThrow();
      });
    });
  });

  describe('CRUD Operations', () => {
    describe('Create Operations', () => {
      it('should create multiple tasks with different titles', async () => {
        const tasks = [
          { title: 'Task 1', description: 'First task' },
          { title: 'Task 2', description: 'Second task' },
          { title: 'Task 3', description: 'Third task' }
        ];

        const createdTasks = await Task.create(tasks);
        
        expect(createdTasks).toHaveLength(3);
        expect(createdTasks[0].title).toBe('Task 1');
        expect(createdTasks[1].title).toBe('Task 2');
        expect(createdTasks[2].title).toBe('Task 3');
      });
    });

    describe('Read Operations', () => {
      beforeEach(async () => {
        await Task.create([
          { title: 'Open Task', status: 'open' },
          { title: 'In Progress Task', status: 'in progress' },
          { title: 'Done Task', status: 'done' }
        ]);
      });

      it('should find all tasks', async () => {
        const tasks = await Task.find({});
        expect(tasks).toHaveLength(3);
      });

      it('should find tasks by status', async () => {
        const openTasks = await Task.find({ status: 'open' });
        const inProgressTasks = await Task.find({ status: 'in progress' });
        const doneTasks = await Task.find({ status: 'done' });
        
        expect(openTasks).toHaveLength(1);
        expect(inProgressTasks).toHaveLength(1);
        expect(doneTasks).toHaveLength(1);
      });

      it('should find task by ID', async () => {
        const originalTask = await Task.create({ title: 'Find Me', description: 'Test task' });
        const foundTask = await Task.findById(originalTask.id);
        
        expect(foundTask.title).toBe('Find Me');
        expect(foundTask.id).toBe(originalTask.id);
      });
    });

    describe('Update Operations', () => {
      let testTask;

      beforeEach(async () => {
        testTask = await Task.create({
          title: 'Update Test Task',
          description: 'Will be updated',
          status: 'open'
        });
      });

      it('should update using findByIdAndUpdate', async () => {
        const updatedTask = await Task.findByIdAndUpdate(
          testTask.id,
          { title: 'Updated via findByIdAndUpdate', status: 'done' },
          { new: true }
        );
        
        expect(updatedTask.title).toBe('Updated via findByIdAndUpdate');
        expect(updatedTask.status).toBe('done');
      });

      it('should update using findOneAndUpdate', async () => {
        const updatedTask = await Task.findOneAndUpdate(
          { _id: testTask.id },
          { description: 'Updated description', status: 'in progress' },
          { new: true }
        );
        
        expect(updatedTask.description).toBe('Updated description');
        expect(updatedTask.status).toBe('in progress');
      });
    });

    describe('Delete Operations', () => {
      let testTask;

      beforeEach(async () => {
        testTask = await Task.create({
          title: 'Delete Test Task',
          description: 'Will be deleted',
          status: 'open'
        });
      });

      it('should delete using findByIdAndDelete', async () => {
        const deletedTask = await Task.findByIdAndDelete(testTask.id);
        const foundTask = await Task.findById(testTask.id);
        
        expect(deletedTask.title).toBe('Delete Test Task');
        expect(foundTask).toBeNull();
      });

      it('should delete using findOneAndDelete', async () => {
        const deletedTask = await Task.findOneAndDelete({ _id: testTask.id });
        const foundTask = await Task.findById(testTask.id);
        
        expect(deletedTask.title).toBe('Delete Test Task');
        expect(foundTask).toBeNull();
      });

      it('should delete using remove method', async () => {
        await testTask.deleteOne();
        const foundTask = await Task.findById(testTask.id);
        
        expect(foundTask).toBeNull();
      });
    });
  });

  describe('Model Methods and Statics', () => {
    describe('toJSON transformation', () => {
      it('should transform _id to id', async () => {
        const task = await Task.create({
          title: 'JSON Test Task',
          description: 'Testing JSON transformation'
        });

        const json = task.toJSON();
        expect(json.id).toBeDefined();
        expect(json._id).toBeUndefined();
      });

      it('should include all task fields in JSON', async () => {
        const task = await Task.create({
          title: 'Complete Task',
          description: 'Full task for JSON test',
          status: 'in progress'
        });

        const json = task.toJSON();
        expect(json.title).toBe('Complete Task');
        expect(json.description).toBe('Full task for JSON test');
        expect(json.status).toBe('in progress');
      });
    });

    describe('build static method', () => {
      it('should create new task instance with build method', () => {
        const taskData = {
          title: 'Built Task',
          description: 'Created with build method',
          status: 'open'
        };

        const task = Task.build(taskData);
        expect(task.title).toBe('Built Task');
        expect(task.description).toBe('Created with build method');
        expect(task.status).toBe('open');
        expect(task.isNew).toBe(true);
      });
    });
  });

  describe('Data Persistence (User Story 9)', () => {
    it('should persist task data correctly', async () => {
      const taskData = {
        title: 'Persistence Test Task',
        description: 'Testing data persistence',
        status: 'in progress'
      };

      // Create task
      const createdTask = await Task.create(taskData);
      const taskId = createdTask.id;

      // Fetch from database
      const fetchedTask = await Task.findById(taskId);

      expect(fetchedTask.title).toBe(taskData.title);
      expect(fetchedTask.description).toBe(taskData.description);
      expect(fetchedTask.status).toBe(taskData.status);
    });

    it('should maintain data integrity after updates', async () => {
      const task = await Task.create({
        title: 'Original Task',
        description: 'Original description',
        status: 'open'
      });

      // Update task
      await Task.findByIdAndUpdate(task.id, {
        title: 'Updated Task',
        status: 'done'
      });

      // Verify persistence
      const updatedTask = await Task.findById(task.id);
      expect(updatedTask.title).toBe('Updated Task');
      expect(updatedTask.description).toBe('Original description');
      expect(updatedTask.status).toBe('done');
    });
  });
});