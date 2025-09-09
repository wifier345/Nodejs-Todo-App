// Load existing todos
window.addEventListener('load', async () => {
    const res = await fetch('/todo/get', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    })

    const data = await res.json()

    if (data.success) {
        data.rows.forEach(row => {
            addTodoItem(row.id, row.title, row.description, row.priority, row.due_date, row.status)
        })
    } else {
        document.getElementById('todoList').innerHTML = '<div class="empty-state">Tidak ada tugas untuk ditampilkan</div>'
        showNotification(data.message, 'error');
    }
})

// Add new todo
document.getElementById('todoForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const title = document.getElementById('todoTitle').value;
    const desc = document.getElementById('todoDesc').value;
    const priority = document.getElementById('todoPriority').value;
    const dueDate = document.getElementById('todoDueDate').value;

    if (!title) {
        showNotification('Judul tugas tidak boleh kosong', 'error');
        return;
    } else if (!dueDate && priority === 'medium') {
        showNotification('Tanggal target harus diisi jika prioritas adalah sedang', 'error');
        return;
    }
    
    const res = await fetch('/todo/add', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, desc, priority, dueDate })
    })
    const data = await res.json()
    if (data.success) {
        showNotification(data.message, 'success');
        document.getElementById('todoForm').reset();
    } else {
        showNotification(data.message, 'error');
    }
    document.getElementById('todoForm').reset();
    addTodoItem(data.id, title, desc, priority, dueDate, data.status);
})

// Add todo item to list
function addTodoItem(id, title, desc, priority, dueDate, status) {
    const todoList = document.getElementById('todoList');
    const todoItem = document.createElement('div');
    todoItem.className = `todo-item ${priority}-priority`;
    
    const priorityText = priority === 'high' ? 'Tinggi' : priority === 'medium' ? 'Sedang' : 'Rendah';
    const formattedDate = dueDate ? new Date(dueDate).toLocaleDateString('id-ID') : 'Tidak ada target';
    const statusText = status === 'completed' ? 'Selesai' : 'Belum Selesai';
    const opacity = status === 'completed' ? 0.5 : 1;
    todoItem.style.opacity = opacity;
    
    todoItem.innerHTML = `
        <div class="todo-header">
            <div class="todo-title">${title}</div>
            <div class="todo-id">ID: ${id}</div>
            <div class="todo-priority priority-${priority}">${priorityText}</div>
        </div>
        <div class="todo-description">${desc || 'Tidak ada deskripsi'}</div>
        <div class="todo-meta">
            <div>Target: ${formattedDate}</div>
            <div class="todo-actions">
                <button class="action-btn complete-btn" onclick="toggleComplete(this)">${statusText}</button>
                <button class="action-btn edit-btn" onclick="openEditModal(this)">Edit</button>
                <button class="action-btn delete-btn" onclick="deleteTodo(this)">Hapus</button>
            </div>
        </div>
    `;
    
    todoList.insertBefore(todoItem, todoList.firstChild);
}

// Toggle complete status
async function toggleComplete(btn) {
    const todoItem = btn.closest('.todo-item');
    const status = todoItem.querySelector('.complete-btn').textContent;
    const todoId = todoItem.querySelector('.todo-id').textContent.split(': ')[1];

    const res = await fetch('todo/status-completed', {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id: todoId, status: status === 'Selesai' ? 'pending' : 'completed' })
    })

    const data = await res.json();
    if (data.status === 'pending') {
        data.status = 'Belum Selesai'
        btn.textContent = data.status;
        todoItem.style.opacity = 1;
        btn.className = 'action-btn complete-btn';
        showNotification(data.message, 'success');
    } else {
        data.status = 'Selesai'
        btn.textContent = data.status;
        todoItem.style.opacity = 0.5;
        btn.className = 'action-btn complete-btn';
        showNotification(data.message, 'success');
    }
}

// Delete todo
async function deleteTodo(btn) {
    if (confirm('Apakah Anda yakin ingin menghapus tugas ini?')) {
        const todoItem = btn.closest('.todo-item');
        let todoId = todoItem.querySelector('.todo-id').textContent;
        todoId = todoId.split(': ')[1];
        const res = await fetch('/todo/delete', {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ todoId })
        })
        const data = await res.json();
        if (data.success) {
        showNotification(data.message, 'success');
        todoItem.remove();
        } else {
        showNotification(data.message, 'error');
        }
    }
}

// Filter todos
function filterTodos(filter) {
    const buttons = document.querySelectorAll('.filter-btn');
    const todos = document.querySelectorAll('.todo-item');
    
    // Update active button
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Filter todos
    todos.forEach(todo => {
        let show = false;
        const status = todo.querySelector('.complete-btn').textContent;
        
        switch(filter) {
            case 'all':
                show = true;
                break;
            case 'pending':
                show = todo.querySelector('.complete-btn').textContent === 'Belum Selesai';
                break;
            case 'completed':
                show = todo.querySelector('.complete-btn').textContent === 'Selesai';
                break;
            case 'high':
                show = todo.classList.contains('high-priority');
                break;
        }
        
        todo.style.display = show ? 'block' : 'none';
    });
}

// Update todo
let currentTodo = null;

function openEditModal(btn) {
    const todoItem = btn.closest('.todo-item');
    const title = todoItem.querySelector('.todo-title').textContent;
    const desc = todoItem.querySelector('.todo-description').textContent;
    const priority = todoItem.querySelector('.todo-priority').textContent;
    let dueDate = todoItem.querySelector('.todo-meta').textContent;
    dueDate = dueDate.split('Target: ')[1];
    const status = todoItem.querySelector('.complete-btn').textContent;
    const id = todoItem.querySelector('.todo-id').textContent.split(': ')[1];
    currentTodo = id;
    
    // Populate form fields dengan data sample
    document.getElementById('editTodoTitle').value = title;
    document.getElementById('editTodoDesc').value = desc || '';
    document.getElementById('editTodoPriority').value = priority;
    document.getElementById('editTodoDueDate').value = dueDate || '';
    document.getElementById('editTodoStatus').value = status.toString();
    
    // Show modal
    document.getElementById('editModal').classList.add('show');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').classList.remove('show');
    document.body.style.overflow = 'auto'; // Restore scrolling
    window.location.reload(); // Refresh page to show changes
    
    // Reset form
    document.getElementById('editTodoForm').reset();
}

// Save edited todo
async function saveEditTodo() {
    // Get form values
    const title = document.getElementById('editTodoTitle').value.trim();
    const desc = document.getElementById('editTodoDesc').value.trim();
    const priority = document.getElementById('editTodoPriority').value;
    const dueDate = document.getElementById('editTodoDueDate').value;
    const status = document.getElementById('editTodoStatus').value;
    
    // Validate
    if (!title) {
        showNotification('Judul tugas harus diisi!', 'error');
        document.getElementById('editTodoTitle').focus();
        return;
    } else if (!dueDate && !completed) {
        showNotification('Tanggal wajib diisi jika tugas belum selesai!', 'error');
        document.getElementById('editTodoDueDate').focus();
        return;
    } else if (!priority) {
        showNotification('Prioritas tugas harus diisi!', 'error');
        document.getElementById('editTodoPriority').focus();
        return;
    }

    // Update todo
    const res = await fetch('/todo/edit', {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id: currentTodo, title, desc, priority, dueDate, status: status === 'Selesai' ? 'completed' : 'pending' })
    })
    const data = await res.json();
    if (!data.success) {
        showNotification(data.message, 'error');
        return;
    }
    showNotification(data.message, 'success');

    // Close modal and show success
    closeEditModal();
}

// Close modal when clicking outside
document.getElementById('editModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeEditModal();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && document.getElementById('editModal').classList.contains('show')) {
        closeEditModal();
    }
});

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        z-index: 1001;
        font-weight: 500;
        animation: slideInRight 0.3s ease-out;
    `;
    notification.textContent = message;
    
    // Add to document
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in forwards';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}