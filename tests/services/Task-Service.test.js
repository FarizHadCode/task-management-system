// Import TaskService
const TaskService = require('../../src/services/TaskService');

// --- PERSIAPAN MOCKING (PENTING) ---
// Karena TaskService.js kamu tidak meng-import 'Task' secara langsung (sepertinya pakai script tag di HTML),
// Kita harus memalsukan class Task agar Jest tidak error bilang "Task is not defined"
global.Task = class MockTask {
    constructor(title, description, priority) {
        this.id = Date.now().toString(); // Pura-pura generate ID
        this.title = title;
        this.description = description;
        this.priority = priority;
        this.completed = false;
    }
    toJSON() {
        return { 
            id: this.id, 
            title: this.title, 
            description: this.description, 
            priority: this.priority 
        };
    }
};

// Kita buat Mock (tiruan) untuk StorageManager
const mockStorage = {
    save: jest.fn(), // Pura-pura nge-save
    load: jest.fn().mockReturnValue([]) // Pura-pura nge-load data kosong
};

describe('Task Service Integration Test', () => {
    let service;

    beforeEach(() => {
        // Reset rekaman panggilan fungsi save/load sebelum setiap test
        jest.clearAllMocks();
        
        // Inisialisasi Service dengan Storage Palsu
        service = new TaskService(mockStorage);
    });

    test('Harus bisa membuat task baru (createTask)', () => {
        // 1. ARRANGE (Siapkan data)
        const judul = 'Tugas Day 3';
        const deskripsi = 'Belajar Integration Testing';
        const prioritas = 'high'; // Sesuai codingan kamu: low, medium, high

        // 2. ACT (Jalankan fungsi di codingan kamu)
        const hasilTask = service.createTask(judul, deskripsi, prioritas);

        // 3. ASSERT (Cek kebenaran)
        // Cek apakah data yang dikembalikan sesuai
        expect(hasilTask.title).toBe(judul);
        expect(hasilTask.priority).toBe(prioritas);
        
        // Cek apakah service mencoba menyimpan ke storage
        // Codinganmu memanggil: this.storage.save('tasks', tasksData)
        expect(mockStorage.save).toHaveBeenCalled();
    });

    test('Harus bisa menghapus task (deleteTask)', () => {
        // 1. Buat task dulu
        const task = service.createTask('Mau Dihapus', 'Desc', 'low');
        const idTask = task.id;

        // 2. Hapus task tersebut
        const statusHapus = service.deleteTask(idTask);

        // 3. Cek apakah berhasil dihapus
        expect(statusHapus).toBe(true);
        expect(service.getTaskById(idTask)).toBeNull(); // Harusnya null karena sudah hilang
    });
});