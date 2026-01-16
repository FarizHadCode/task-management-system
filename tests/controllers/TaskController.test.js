const TestDataFactory = require('../helpers/TestDataFactory');
const TestAssertions = require('../helpers/TestAssertions');
const TaskController = require('../../src/controllers/TaskController');
const TaskRepository = require('../../src/repositories/TaskRepository');
const UserRepository = require('../../src/repositories/UserRepository');

describe('TaskController', () => {
    let taskController, taskRepository, userRepository, mockStorage, testUser;
    
    beforeEach(() => {
        mockStorage = TestDataFactory.createMockStorage();
        taskRepository = new TaskRepository(mockStorage);
        userRepository = new UserRepository(mockStorage);
        taskController = new TaskController(taskRepository, userRepository);
        
        testUser = userRepository.create(TestDataFactory.createValidUserData());
        // Set current user manual
        if (typeof taskController.setCurrentUser === 'function') {
            taskController.setCurrentUser(testUser.id);
        } else {
            taskController.currentUser = testUser;
        }
    });
    
    describe('Task Creation', () => {
        test('should create task successfully', () => {
            const taskData = TestDataFactory.createValidTaskData();
            const response = taskController.createTask(taskData);
            TestAssertions.assertControllerResponse(response, true);
            expect(response.data.title).toBe(taskData.title);
        });
        
        test('should fail when user not logged in', () => {
            taskController.currentUser = null;
            const response = taskController.createTask(TestDataFactory.createValidTaskData());
            TestAssertions.assertControllerResponse(response, false);
        });
        
        test('should fail when title is empty', () => {
            const response = taskController.createTask(TestDataFactory.createValidTaskData({ title: '' }));
            TestAssertions.assertControllerResponse(response, false);
        });
        
        test('should fail when assignee does not exist', () => {
            const response = taskController.createTask(TestDataFactory.createValidTaskData({ assigneeId: 'fake' }));
            TestAssertions.assertControllerResponse(response, false);
        });
    });
    
    describe('Task Retrieval', () => {
        let testTask;
        beforeEach(() => {
            testTask = taskController.createTask(TestDataFactory.createValidTaskData()).data;
        });
        
        test('should get all user tasks', () => {
            const response = taskController.getTasks();
            expect(response.data).toHaveLength(1);
        });
        
        test('should get task by ID', () => {
            const response = taskController.getTask(testTask.id);
            expect(response.data.id).toBe(testTask.id);
        });
        
        test('should fail to get non-existent task', () => {
            const response = taskController.getTask('fake');
            TestAssertions.assertControllerResponse(response, false);
        });
        
        test('should filter tasks by status', () => {
            const t2 = taskController.createTask(TestDataFactory.createValidTaskData({ title: 'T2' })).data;
            taskController.updateTask(t2.id, { status: 'completed' });
            
            const pending = taskController.getTasks({ status: 'pending' });
            const completed = taskController.getTasks({ status: 'completed' });
            
            expect(pending.data.length).toBeGreaterThan(0);
            expect(completed.data.length).toBeGreaterThan(0);
        });
    });
    
    describe('Task Updates', () => {
        let testTask;
        beforeEach(() => {
            testTask = taskController.createTask(TestDataFactory.createValidTaskData()).data;
        });
        
        test('should update task successfully', () => {
            const response = taskController.updateTask(testTask.id, { title: 'New Title' });
            expect(response.data.title).toBe('New Title');
        });
        
        test('should fail to update non-existent task', () => {
            const response = taskController.updateTask('fake', { title: 'New' });
            TestAssertions.assertControllerResponse(response, false);
        });
        
        test('should toggle task status', () => {
            const res1 = taskController.toggleTaskStatus(testTask.id);
            expect(res1.data.status).toBe('completed');
            const res2 = taskController.toggleTaskStatus(testTask.id);
            expect(res2.data.status).toBe('pending');
        });
    });
    
    describe('Task Deletion', () => {
        let testTask;
        beforeEach(() => {
            testTask = taskController.createTask(TestDataFactory.createValidTaskData()).data;
        });
        
        test('should delete task successfully', () => {
            const response = taskController.deleteTask(testTask.id);
            TestAssertions.assertControllerResponse(response, true);
            const check = taskController.getTask(testTask.id);
            TestAssertions.assertControllerResponse(check, false);
        });
        
        test('should fail to delete non-existent task', () => {
            const response = taskController.deleteTask('fake');
            TestAssertions.assertControllerResponse(response, false);
        });
    });
    
    describe('Search & Stats', () => {
        beforeEach(() => {
            taskController.createTask(TestDataFactory.createValidTaskData({ title: 'Task A' }));
            taskController.createTask(TestDataFactory.createValidTaskData({ title: 'Task B' }));
        });
        
        test('should search tasks', () => {
            const response = taskController.searchTasks('Task A');
            expect(response.data).toHaveLength(1);
        });
        
        test('should fail search with empty query', () => {
            const response = taskController.searchTasks('');
            TestAssertions.assertControllerResponse(response, false);
        });
        
        test('should get task statistics', () => {
            const response = taskController.getTaskStats();
            expect(response.data.total).toBe(2);
        });
    });
    
    describe('Permissions', () => {
        test('should not allow access to other user task', () => {
            const otherUser = userRepository.create(TestDataFactory.createValidUserData({ username: 'other', email: 'other@m.com' }));
            
            // Login as other user & create task
            taskController.setCurrentUser(otherUser.id);
            const otherTask = taskController.createTask(TestDataFactory.createValidTaskData()).data;
            
            // Login back as testUser
            taskController.setCurrentUser(testUser.id);
            
            const response = taskController.getTask(otherTask.id);
            TestAssertions.assertControllerResponse(response, false);
        });
        
        test('should not allow updating other user task', () => {
            const otherUser = userRepository.create(TestDataFactory.createValidUserData({ username: 'other', email: 'other@m.com' }));
            taskController.setCurrentUser(otherUser.id);
            const otherTask = taskController.createTask(TestDataFactory.createValidTaskData()).data;
            taskController.setCurrentUser(testUser.id);
            
            const response = taskController.updateTask(otherTask.id, { title: 'Hack' });
            TestAssertions.assertControllerResponse(response, false);
        });
        
        test('should not allow deleting other user task', () => {
            const otherUser = userRepository.create(TestDataFactory.createValidUserData({ username: 'other', email: 'other@m.com' }));
            taskController.setCurrentUser(otherUser.id);
            const otherTask = taskController.createTask(TestDataFactory.createValidTaskData()).data;
            taskController.setCurrentUser(testUser.id);
            
            const response = taskController.deleteTask(otherTask.id);
            TestAssertions.assertControllerResponse(response, false);
        });
    });
});