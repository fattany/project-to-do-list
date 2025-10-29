// Menunggu DOM (Document Object Model) siap
document.addEventListener('DOMContentLoaded', () => {

    // === 1. Selektor DOM ===
    const todoForm = document.getElementById('todo-form');
    const taskInput = document.getElementById('task-input');
    const dateInput = document.getElementById('date-input');
    const todoList = document.getElementById('todo-list');
    const filterButton = document.getElementById('filter-button');
    const deleteAllButton = document.getElementById('delete-all-button');

    // === 2. State Aplikasi ===
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let filterState = 'all'; // 'all' atau 'pending'

    // === 3. Fungsi Render (Menampilkan Tugas) ===
    const renderTasks = () => {
        // [Fitur: Display To-Do List]
        todoList.innerHTML = ''; // Kosongkan daftar sebelum mengisi

        if (tasks.length === 0) {
            todoList.innerHTML = '<li class="no-task">Belum ada tugas</li>';
            return;
        }

        const tasksToRender = tasks.filter(task => {
            if (filterState === 'pending') {
                return task.status === 'pending';
            }
            return true; // 'all'
        });

        if (tasksToRender.length === 0 && filterState === 'pending') {
             todoList.innerHTML = '<li class="no-task">Tidak ada tugas pending</li>';
             return;
        }

        tasksToRender.forEach(task => {
            const li = document.createElement('li');
            li.className = `todo-item ${task.status === 'completed' ? 'completed' : ''}`;
            li.setAttribute('data-id', task.id);

            // Format tanggal (opsional, tapi bagus)
            const formattedDate = task.date 
                ? new Date(task.date + 'T00:00:00').toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
                : 'Tanpa Tanggal';

            li.innerHTML = `
                <span class="task-text">${task.text}</span>
                <span class="task-date">${formattedDate}</span>
                <span class="task-status">${task.status}</span>
                <span class="task-actions">
                    <button class="btn-done">${task.status === 'pending' ? 'Done' : 'Undo'}</button>
                    <button class="btn-delete">Delete</button>
                </span>
            `;
            todoList.appendChild(li);
        });
    };

    // === 4. Fungsi Simpan ke Local Storage ===
    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    // === 5. Event Listener untuk Tambah Tugas ===
    // [Fitur: Form To-Do and Date Input] + [Fitur: Add]
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Mencegah form submit (refresh halaman)

        const taskText = taskInput.value.trim();
        const taskDate = dateInput.value;

        // [Fitur: Validate Input Form]
        if (taskText === '') {
            alert('Tugas tidak boleh kosong!');
            return;
        }
        if (taskDate === '') {
            alert('Tanggal harus diisi!');
            return;
        }

        // Buat objek tugas baru
        const newTask = {
            id: Date.now().toString(), // ID unik
            text: taskText,
            date: taskDate,
            status: 'pending' // 'pending' atau 'completed'
        };

        // Tambahkan ke array 'tasks'
        tasks.push(newTask);
        
        saveTasks(); // Simpan
        renderTasks(); // Tampilkan ulang

        // Kosongkan input
        taskInput.value = '';
        dateInput.value = '';
    });

    // === 6. Event Listener untuk Aksi pada Daftar Tugas (Delete / Done / Undo) ===
    // [Fitur: Delete]
    todoList.addEventListener('click', (e) => {
        const target = e.target;
        const parentLi = target.closest('li');
        if (!parentLi) return; // Klik di luar item

        const taskId = parentLi.getAttribute('data-id');

        // Tombol Delete
        if (target.classList.contains('btn-delete')) {
            tasks = tasks.filter(task => task.id !== taskId);
            saveTasks();
            renderTasks();
        }

        // Tombol Done / Undo
        if (target.classList.contains('btn-done')) {
            tasks = tasks.map(task => {
                if (task.id === taskId) {
                    // Balik statusnya
                    task.status = (task.status === 'pending' ? 'completed' : 'pending');
                }
                return task;
            });
            saveTasks();
            renderTasks();
        }
    });

    // === 7. Event Listener untuk Filter ===
    // [Fitur: Filter]
    filterButton.addEventListener('click', () => {
        if (filterState === 'all') {
            filterState = 'pending';
            filterButton.textContent = 'Filter (Pending)';
        } else {
            filterState = 'all';
            filterButton.textContent = 'Filter (All)';
        }
        renderTasks(); // Tampilkan ulang dengan filter baru
    });

    // === 8. Event Listener untuk Hapus Semua ===
    // [Fitur: Delete (All)]
    deleteAllButton.addEventListener('click', () => {
        if (confirm('Apakah Anda yakin ingin menghapus SEMUA tugas?')) {
            tasks = [];
            saveTasks();
            renderTasks();
        }
    });

    // === 9. Panggil Render Awal ===
    renderTasks();
});