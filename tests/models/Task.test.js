// Mengambil file Task dari folder src kamu
const Task = require('../../src/models/Task');

describe('Task Model', () => {
    test('Harus bisa membuat object Task dengan data yang benar', () => {
        // 1. ARRANGE (Siapkan data)
        const judul = "Belajar Testing";
        const deskripsi = "Mengerjakan tugas Day 3";
        // REVISI: Ganti userId jadi priority agar sesuai dengan Task.js kamu
        const priority = "medium"; 

        // 2. ACT (Jalankan kode)
        // Kita kirim (judul, deskripsi, priority)
        const task = new Task(judul, deskripsi, priority);

        // 3. ASSERT (Cek hasil)
        expect(task.title).toBe(judul); 
        expect(task.description).toBe(deskripsi);
        
        // Cek apakah priority tersimpan dengan benar
        expect(task.priority).toBe(priority); 
        
        // Cek ID (biasanya dibuat otomatis)
        expect(task.id).toBeDefined(); 
    });
});