const TestDataFactory = require('../helpers/TestDataFactory');
const TestAssertions = require('../helpers/TestAssertions');
const UserRepository = require('../../src/repositories/UserRepository');

// Mock User class manual jika diperlukan, tapi kita coba pakai repo aslinya
const User = require('../../src/models/User');

describe('UserRepository', () => {
    let userRepository;
    let mockStorage;
    
    beforeEach(() => {
        mockStorage = TestDataFactory.createMockStorage();
        userRepository = new UserRepository(mockStorage);
    });
    
    describe('User Creation', () => {
        test('should create user successfully', () => {
            const userData = TestDataFactory.createValidUserData();
            const user = userRepository.create(userData);
            expect(user.username).toBe(userData.username);
            expect(mockStorage.save).toHaveBeenCalled();
        });
        
        test('should throw error for duplicate username', () => {
            const userData = TestDataFactory.createValidUserData();
            userRepository.create(userData);
            expect(() => {
                userRepository.create(userData);
            }).toThrow("Username 'testuser' sudah digunakan");
        });
        
        test('should throw error for duplicate email', () => {
            const userData1 = TestDataFactory.createValidUserData();
            const userData2 = TestDataFactory.createValidUserData({ username: 'diff', email: userData1.email });
            userRepository.create(userData1);
            expect(() => {
                userRepository.create(userData2);
            }).toThrow("Email 'test@example.com' sudah digunakan");
        });
    });
    
    describe('User Retrieval', () => {
        let testUser;
        beforeEach(() => {
            testUser = userRepository.create(TestDataFactory.createValidUserData());
        });
        
        test('should find user by ID', () => {
            const found = userRepository.findById(testUser.id);
            expect(found.id).toBe(testUser.id);
        });
        
        test('should return null for non-existent ID', () => {
            expect(userRepository.findById('fake')).toBeNull();
        });
        
        test('should find user by username', () => {
            const found = userRepository.findByUsername(testUser.username);
            expect(found.username).toBe(testUser.username);
        });
        
        test('should find user by email', () => {
            const found = userRepository.findByEmail(testUser.email);
            expect(found.email).toBe(testUser.email);
        });
        
        test('should return all users', () => {
            userRepository.create(TestDataFactory.createValidUserData({ username: 'u2', email: 'u2@mail.com' }));
            expect(userRepository.findAll()).toHaveLength(2);
        });
        
        test('should return only active users', () => {
            const user2 = userRepository.create(TestDataFactory.createValidUserData({ username: 'u2', email: 'u2@mail.com' }));
            user2.deactivate();
            userRepository.update(user2.id, { isActive: false });
            expect(userRepository.findActive()).toHaveLength(1);
        });
    });
    
    describe('User Updates', () => {
        let testUser;
        beforeEach(() => {
            testUser = userRepository.create(TestDataFactory.createValidUserData());
        });
        
        test('should update user profile', () => {
            const updated = userRepository.update(testUser.id, { fullName: 'New Name' });
            expect(updated.fullName).toBe('New Name');
            expect(mockStorage.save).toHaveBeenCalled();
        });
        
        test('should record login', () => {
            const updated = userRepository.recordLogin(testUser.id);
            expect(updated.lastLoginAt).toBeDefined();
        });
        
        test('should return null when updating non-existent user', () => {
            expect(userRepository.update('fake', {})).toBeNull();
        });
    });
    
    describe('User Search', () => {
        beforeEach(() => {
            userRepository.create({ username: 'john_doe', email: 'j@m.com', fullName: 'John Doe' });
            userRepository.create({ username: 'jane_doe', email: 'jane@m.com', fullName: 'Jane Doe' });
        });
        
        test('should search users by username', () => {
            expect(userRepository.search('john')).toHaveLength(1);
        });
        
        test('should search users by email', () => {
            expect(userRepository.search('jane@')).toHaveLength(1);
        });
        
        test('should search users by full name', () => {
            expect(userRepository.search('Doe')).toHaveLength(2);
        });
        
        test('should return empty for no matches', () => {
            expect(userRepository.search('xyz')).toHaveLength(0);
        });
    });
});