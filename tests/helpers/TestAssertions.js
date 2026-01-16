/**
 * Test Assertions - Helper untuk assertions yang sering dipakai
 */
class TestAssertions {
    static assertTaskHasRequiredProperties(task) {
        expect(task).toHaveProperty('id');
        expect(task).toHaveProperty('title');
        expect(task).toHaveProperty('ownerId');
        // Sesuaikan properti ini dengan EnhancedTask.js kamu
        // Jika error, nanti kita sesuaikan lagi
    }
    
    static assertUserHasRequiredProperties(user) {
        expect(user).toHaveProperty('id');
        expect(user).toHaveProperty('username');
        expect(user).toHaveProperty('email');
    }
    
    static assertControllerResponse(response, shouldSucceed = true) {
        expect(response).toHaveProperty('success');
        expect(response.success).toBe(shouldSucceed);
    }
}

module.exports = TestAssertions;