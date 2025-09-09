// var
const username = document.getElementById('username')
const email = document.getElementById('email')
const password = document.getElementById('password')
const confirmPassword = document.getElementById('confirm-password')
const showPasswordCheckbox = document.getElementById('show-password')
const submitBtn = document.querySelector('.submit-btn')

submitBtn.addEventListener('click', async (e) => {
    e.preventDefault()

    if (password.value !== confirmPassword.value) {
    alert('Passwords do not match')
    return
    }

    const res = await fetch('/register', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        username: username.value,
        email: email.value,
        password: password.value
    })
    })

    const data = await res.json()

    if (data.success) {
    showNotification(data.message, 'success')
    setTimeout(() => {
        showNotification('Directing you to login page...', 'success')
        setTimeout(() => {
            window.location.href = data.redirect || '/login' 
        }, 1500)
    }, 500)
    } else {
    showNotification(data.message, 'error')
    }
})

// function show password
function showPassword() {
    if (showPasswordCheckbox.checked) {
    password.type = 'text'
    confirmPassword.type = 'text'
    } else {
    password.type = 'password'
    confirmPassword.type = 'password'
    }
}
// event listener show password
showPasswordCheckbox.addEventListener('change', showPassword)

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