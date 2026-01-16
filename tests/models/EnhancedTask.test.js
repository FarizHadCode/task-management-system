const TestDataFactory = require('../helpers/TestDataFactory');
const TestAssertions = require('../helpers/TestAssertions');
const EnhancedTask = require('../../src/models/EnhancedTask');

describe('EnhancedTask Model', () => {
    describe('Task Creation', () => {
        test('should create task with required properties', () => {
            const taskData = TestDataFactory.createValidTaskData();
            const task = new EnhancedTask(
                taskData.title, 
                taskData.description, 
                taskData.ownerId,
                { category: taskData.category, priority: taskData.priority }
            );
            expect(task.title).toBe(taskData.title);
            expect(task.category).toBe(taskData.category);
            TestAssertions.assertTaskHasRequiredProperties(task);
        });
        
        test('should throw error when title is empty', () => {
            const taskData = TestDataFactory.createValidTaskData({ title: '' });
            expect(() => {
                new EnhancedTask(taskData.title, taskData.description, taskData.ownerId);
            }).toThrow('Judul task wajib diisi');
        });
        
        test('should throw error when ownerId is missing', () => {
            const taskData = TestDataFactory.createValidTaskData();
            expect(() => {
                new EnhancedTask(taskData.title, taskData.description, null);
            }).toThrow('Owner ID wajib diisi');
        });
        
        test('should set default values correctly', () => {
            const taskData = TestDataFactory.createValidTaskData();
            const task = new EnhancedTask(taskData.title, taskData.description, taskData.ownerId);
            expect(task.category).toBe('personal');
            expect(task.priority).toBe('medium');
            expect(task.status).toBe('pending');
        });
    });
    
    describe('Task Properties', () => {
        let task;
        beforeEach(() => {
            const taskData = TestDataFactory.createValidTaskData();
            task = new EnhancedTask(taskData.title, taskData.description, taskData.ownerId);
        });
        
        test('should calculate isCompleted correctly', () => {
            expect(task.isCompleted).toBe(false);
            task.updateStatus('completed');
            expect(task.isCompleted).toBe(true);
        });
        
        test('should calculate isOverdue correctly', () => {
            expect(task.isOverdue).toBe(false);
            const pastDate = new Date();
            pastDate.setDate(pastDate.getDate() - 1);
            task.setDueDate(pastDate);
            expect(task.isOverdue).toBe(true);
            task.updateStatus('completed');
            expect(task.isOverdue).toBe(false);
        });
        
        test('should calculate daysUntilDue correctly', () => {
            expect(task.daysUntilDue).toBeNull();
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            task.setDueDate(tomorrow);
            expect(task.daysUntilDue).toBe(1);
        });
    });
    
    describe('Task Updates', () => {
        let task;
        beforeEach(() => {
            const taskData = TestDataFactory.createValidTaskData();
            task = new EnhancedTask(taskData.title, taskData.description, taskData.ownerId);
        });
        
        test('should update title successfully', () => {
            const newTitle = 'Updated Task Title';
            task.updateTitle(newTitle);
            expect(task.title).toBe(newTitle);
        });
        
        test('should throw error when updating title to empty', () => {
            expect(() => task.updateTitle('')).toThrow('Judul task tidak boleh kosong');
        });
        
        test('should update category successfully', () => {
            task.updateCategory('study');
            expect(task.category).toBe('study');
        });
        
        test('should throw error for invalid category', () => {
            expect(() => task.updateCategory('invalid')).toThrow('Kategori tidak valid');
        });
        
        test('should add and remove tags', () => {
            task.addTag('urgent');
            task.addTag('important');
            expect(task.tags).toHaveLength(2);
            task.removeTag('urgent');
            expect(task.tags).toHaveLength(1);
        });
        
        test('should not add duplicate tags', () => {
            task.addTag('urgent');
            task.addTag('urgent');
            expect(task.tags.filter(tag => tag === 'urgent')).toHaveLength(1);
        });
    });

    describe('Task Serialization', () => {
        test('should serialize and deserialize correctly', () => {
            const taskData = TestDataFactory.createValidTaskData();
            const originalTask = new EnhancedTask(taskData.title, taskData.description, taskData.ownerId);
            const json = originalTask.toJSON();
            const restoredTask = EnhancedTask.fromJSON(json);
            expect(restoredTask.id).toBe(originalTask.id);
            expect(restoredTask.title).toBe(originalTask.title);
        });
    });
});