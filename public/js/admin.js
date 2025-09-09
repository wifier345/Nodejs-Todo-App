const currentUserId = "<%= id %>"; // Assuming john_doe (id: 1) is the logged-in admin.
let currentFilter = 'all';
let currentUserFilter = 'all';
let allUsers = []; // Array to store all users
let allTodos = []; // Array to store all todos
let currentUser = {}; // Object to store the current user

document.addEventListener('DOMContentLoaded', async () => {
    await fetchAllUsers();
    await fetchAllTodos();
    updateAdminStats();
    loadUsers();
    loadTodos();
    loadFilterUsers();
});

// -- FETCHS START--//
async function fetchAllUsers() {
    try {
        const resAllUsers = await fetch('/users/admin/all-users', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        }) 
        const dataAllUsers = await resAllUsers.json();
        if (!dataAllUsers.success) {
            showNotification('Failed to fetch all users: ' + dataAllUsers.message, 'error');
            return;
        }
        allUsers = dataAllUsers.row;
    } catch (err) {
        showNotification('Failed to fetch all users: ' + err.message, 'error');
        return;
    }
}

async function fetchAllTodos() {
    try {
        const resAllTodos = await fetch('/todo/admin/all-todos', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        })

        const dataAllTodos = await resAllTodos.json();
        if (!dataAllTodos.success) {
            showNotification('Failed to fetch all todos: ' + dataAllTodos.message, 'error');
            return;
        }
        allTodos = dataAllTodos.row;
    } catch (err) {
        showNotification('Failed to fetch all todos: ' + err.message, 'error');
        return;
    }
}

// -- FETCHS END--//

// -- TODO START --//
async function updateAdminStats() {
    await fetchAllUsers();
    await fetchAllTodos();

    const completedCount = allTodos.filter(todo => todo.status === 'completed').length;
    const pendingCount = allTodos.filter(todo => todo.status === 'pending').length;
    
    document.getElementById('totalUsers').textContent = allUsers.length;
    document.getElementById('totalTodos').textContent = allTodos.length;
    document.getElementById('completedTodos').textContent = completedCount;
    document.getElementById('pendingTodos').textContent = pendingCount;
}

async function loadTodos() {
    await fetchAllTodos();
    const todoList = document.getElementById('todoList');
    todoList.innerHTML = '';

    let todosToShow = allTodos;

    // Filter by user for admin
    if (currentUserFilter !== 'all') {
        const user = allUsers.find(u => u.username === currentUserFilter);
        if (user) {
            todosToShow = todosToShow.filter(todo => todo.user_id === user.id);
        }
    }

    // Apply todo filters
    if (currentFilter !== 'all') {
        switch(currentFilter) {
            case 'pending':
                todosToShow = todosToShow.filter(todo => todo.status === 'pending');
                break;
            case 'completed':
                todosToShow = todosToShow.filter(todo => todo.status === 'completed');
                break;
            case 'high':
                todosToShow = todosToShow.filter(todo => todo.priority === 'high');
                break;
        }
    }

    if (todosToShow.length === 0) {
        todoList.innerHTML = '<div class="empty-state">Tidak ada tugas untuk ditampilkan</div>';
        return;
    }

    todosToShow.forEach(todo => {
        const user = allUsers.find(u => u.id === todo.user_id);
        const todoElement = createTodoElement(todo, user);
        todoList.appendChild(todoElement);
    });
}

function createTodoElement(todo, user) {
    const todoItem = document.createElement('div');
    todoItem.className = `todo-item ${todo.priority}-priority ${todo.completed ? 'completed' : ''}`;
    todoItem.dataset.todoId = todo.id;
    
    const priorityText = todo.priority === 'high' ? 'Tinggi' : todo.priority === 'medium' ? 'Sedang' : 'Rendah';
    const formattedDate = todo.due_date ? new Date(todo.due_date).toLocaleDateString('id-ID') : 'Tidak ada target';
    const statusText = todo.status === 'completed' ? 'Selesai' : 'Belum Selesai';
    const opacity = todo.status === 'completed' ? 0.5 : 1;
    todoItem.style.opacity = opacity;
    
    todoItem.innerHTML = `
        <div class="todo-user-badge">${user.username}</div>
        <div class="todo-header">
            <div class="todo-title">${todo.title}</div>
            <div class="todo-id">ID: ${todo.id}</div>
            <div class="todo-priority priority-${todo.priority}">${priorityText}</div>
        </div>
        <div class="todo-description">${todo.description || 'Tidak ada deskripsi'}</div>
        <div class="todo-meta">
            <div>Target: ${formattedDate}</div>
            <div class="todo-actions">
                <button class="action-btn complete-btn" onclick="toggleComplete(this)">${statusText}</button>
                <button class="action-btn edit-btn" onclick="openEditModal(this)">Edit</button>
                <button class="action-btn delete-btn" onclick="deleteTodo(this)">Hapus</button>
            </div>
        </div>
    `;
    
    return todoItem;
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
    loadTodos();
    updateAdminStats();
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
    loadTodos();
    updateAdminStats();
}

// Filter todos
function filterTodos(filter) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    currentFilter = filter;
    loadTodos();
}

// user filter
function loadFilterUsers() {
    const userFilter = document.querySelector('.user-filter');
    userFilter.innerHTML = '';

    userFilter.innerHTML += `
        <button class="user-filter-btn active" onclick="filterByUser('all')">All</button>
    `;

    allUsers.forEach(user => {
        userFilter.innerHTML += `
        <button class="user-filter-btn" onclick="filterByUser('${user.username}')">${user.username}</button>
        `;
    });
}

// Filter by user
function filterByUser(username) {
    const buttons = document.querySelectorAll('.user-filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    currentUserFilter = username;
    loadTodos();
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
    document.getElementById('editTodoDueDate').value = dueDate;
    document.getElementById('editTodoStatus').value = 'Pending';
    
    // Show modal
    document.getElementById('editModal').classList.add('show');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').classList.remove('show');
    document.body.style.overflow = 'auto'; // Restore scrolling
    loadTodos();
    updateAdminStats();
    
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

// -- TODO END --//

// -- USER START --//
// User Management Functions
let editingUserId = null;

function updateUserStats() {
    const adminCount = allUsers.filter(user => user.role === 'admin').length;
    const regularUserCount = allUsers.filter(user => user.role === 'user').length;
    
    // Count new users this month
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const newUsersThisMonth = allUsers.filter(user => {
        const userDate = new Date(user.created_at);
        return userDate.getMonth() === currentMonth && userDate.getFullYear() === currentYear;
    }).length;
    
    document.getElementById('adminCount').textContent = adminCount;
    document.getElementById('regularUserCount').textContent = regularUserCount;
    document.getElementById('newUsersThisMonth').textContent = newUsersThisMonth;
}

async function loadUsers() {
    await fetchAllUsers();
    const userTableBody = document.getElementById('userTableBody');
    userTableBody.innerHTML = '';
    
    const searchTerm = document.getElementById('searchUser').value.toLowerCase();
    let filteredUsers = allUsers;
    
    if (searchTerm) {
        filteredUsers = allUsers.filter(user => 
            user.username.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm)
        );
    }
    
    filteredUsers.forEach(user => {
        const userTodos = allTodos.filter(todo => todo.user_id === user.id).length;
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>#${user.id}</td>
            <td><strong>${user.username}</strong></td>
            <td>${user.email}</td>
            <td><span class="user-role-badge ${user.role}">${user.role === 'admin' ? 'Admin' : 'User'}</span></td>
            <td>${new Date(user.created_at).toLocaleDateString('id-ID')}</td>
            <td>${userTodos}</td>
            <td class="user-actions-cell">
                <button class="user-action-btn edit-user-btn" onclick="editUser(${user.id})">Edit</button>
                <button class="user-action-btn toggle-role-btn" onclick="toggleUserRole(${user.id})">${user.role === 'admin' ? 'Jadikan User' : 'Jadikan Admin'}</button>
                ${user.id !== currentUserId ? `<button class="user-action-btn delete-user-btn" onclick="deleteUser(${user.id})">Hapus</button>` : ''}
            </td>
        `;
        
        userTableBody.appendChild(row);
    });
    
    updateUserStats();
}

function openAddUserModal() {
    editingUserId = null;
    document.getElementById('modalTitle').textContent = 'Tambah User Baru';
    document.getElementById('submitUserBtn').textContent = 'Tambah User';
    document.getElementById('userForm').reset();
    document.getElementById('modalPassword').required = true;
    document.getElementById('userModal').style.display = 'block';
}

function editUser(userId) {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    
    editingUserId = userId;
    document.getElementById('modalTitle').textContent = 'Edit User';
    document.getElementById('submitUserBtn').textContent = 'Update User';
    document.getElementById('modalUsername').value = user.username;
    document.getElementById('modalEmail').value = user.email;
    document.getElementById('modalPassword').value = '';
    document.getElementById('modalPassword').required = false;
    document.getElementById('modalRole').value = user.role;
    document.getElementById('userModal').style.display = 'block';
}

function closeUserModal() {
    document.getElementById('userModal').style.display = 'none';
    editingUserId = null;
}

async function toggleUserRole(userId) {
    if (userId === currentUserId) {
        alert('Anda tidak bisa mengubah role Anda sendiri!');
        return;
    }
    
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    const confirmMessage = `Apakah Anda yakin ingin mengubah role ${user.username} menjadi ${newRole}?`;
    
    if (confirm(confirmMessage)) {
        const res = await fetch('/users/admin/edit-role', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: userId,
                role: newRole
            })
        });
        
        const data = await res.json();
        if (!data.success) {
            showNotification(data.message, 'error');
            return;
        }
        showNotification(data.message, 'success');
        
        loadUsers();
        updateUserFilterButtons();
        showNotification(`Role ${user.username} berhasil diubah menjadi ${newRole}!`, 'success');
    }
}

async function deleteUser(userId) {
    if (userId === currentUserId) {
        showNotification('Anda tidak bisa menghapus akun Anda sendiri!', 'error');
        return;
    }
    
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    
    const userTodos = allTodos.filter(todo => todo.user_id === userId);
    let confirmMessage = `Apakah Anda yakin ingin menghapus user "${user.username}"?`;
    
    if (userTodos.length > 0) {
        confirmMessage += `\n\nUser ini memiliki ${userTodos.length} todos. Semua todos akan ikut terhapus!`;
    }
    
    if (confirm(confirmMessage)) {
        // Remove user
        const userIndex = allUsers.findIndex(u => u.id === userId);
        if (userIndex !== -1) {
            const res = await fetch('/users/admin/delete', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: userId
                })
            });
            const data = await res.json();
            if (!data.success) {
                showNotification(data.message, 'error');
                return;
            }

            const resTodo = await fetch('/todo/admin/delete-by-user', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    user_id: userId
                })
            });
            const dataTodo = await resTodo.json();
            if (!dataTodo.success) {
                showNotification(dataTodo.message, 'error');
                return;
            }
            showNotification('User dan todos berhasil dihapus!', 'success');
        }
        
        loadUsers();
        loadTodos();
        updateAdminStats();
        updateUserFilterButtons();
        
        showNotification(`User "${user.username}" dan semua todosnya berhasil dihapus!`, 'success');
    }
}

function searchUsers() {
    loadUsers();
}

function updateUserFilterButtons() {
    const userFilterContainer = document.querySelector('.user-filter');
    userFilterContainer.innerHTML = '<button class="user-filter-btn active" onclick="filterByUser(\'all\')">Semua User</button>';
    
    allUsers.forEach(user => {
        const button = document.createElement('button');
        button.className = 'user-filter-btn';
        button.textContent = user.username;
        button.onclick = () => filterByUser(user.username);
        userFilterContainer.appendChild(button);
    });
}

// Handle user form submission
document.getElementById('userForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const username = document.getElementById('modalUsername').value.trim();
    const email = document.getElementById('modalEmail').value.trim();
    const password = document.getElementById('modalPassword').value;
    const role = document.getElementById('modalRole').value;
    
    // Validation
    if (!username || !email) {
        showNotification('Username dan email harus diisi!', 'error');
        return;
    }
    
    // Check if username or email already exists (except when editing current user)
    const existingUser = allUsers.find(u => 
        (u.username.toLowerCase() === username.toLowerCase() || 
        u.email.toLowerCase() === email.toLowerCase()) &&
        u.id !== editingUserId
    );
    
    if (existingUser) {
        showNotification('Username atau email sudah digunakan!', 'error');
        return;
    }
    
    if (editingUserId) {
        // Edit existing user
        const user = allUsers.find(u => u.id === editingUserId);
        if (user) {
            const res = await fetch('/users/admin/edit', {
                method: 'PUT', 
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: editingUserId,
                    username,
                    email,
                    password,
                    role
                })
            })

            const data = await res.json();
            if (!data.success) {
                showNotification(data.message, 'error');
                return;
            }
            showNotification(data.message, 'success');
        }
    } else {
        // Add new user
        if (!password.trim()) {
            showNotification('Password harus diisi untuk user baru!', 'error');
            return;
        }

        const res = await fetch('/users/admin/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                email,
                password,
                role
            })
        });

        const data = await res.json();
        if (!data.success) {
            showNotification(data.message, 'error');
            return;
        }
        showNotification(data.message, 'success')
    }
    
    closeUserModal();
    loadUsers();
    updateAdminStats();
    updateUserFilterButtons();
});

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('userModal');
    if (event.target === modal) {
        closeUserModal();
    }
}

// Close modal with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && document.getElementById('editModal').classList.contains('show')) {
        closeEditModal();
    } else if (e.key === 'Escape' && document.getElementById('userModal').style.display === 'block') {
        closeUserModal();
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