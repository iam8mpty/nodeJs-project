// auth.js
async function updateAuthButtons() {
    const authBlock = document.getElementById('auth-buttons');
    if (!authBlock) return;

    try {
        const res = await fetch('/api/me');
        
        if (res.ok) {
            const user = await res.json();
            // Показываем имя пользователя
            authBlock.innerHTML = `
                <span class="user-greeting">👤 <strong>${user.username}</strong></span>
                <a href="profile.html" class="primary-btn">Профиль</a>
                <button onclick="logout()" class="primary-btn" style="background:#ff4d4d;">Выход</button>
            `;
        } else {
            authBlock.innerHTML = `
                <a href="login.html" class="primary-btn">Войти</a>
                <a href="register.html" class="primary-btn" style="background: linear-gradient(135deg, #9f4dff, #ff7cff);">Регистрация</a>
            `;
        }
    } catch (e) {
        console.error("Ошибка авторизации");
        authBlock.innerHTML = `
            <a href="login.html" class="primary-btn">Войти</a>
            <a href="register.html" class="primary-btn" style="background: linear-gradient(135deg, #9f4dff, #ff7cff);">Регистрация</a>
        `;
    }
}

async function logout() {
    if (confirm("Выйти из аккаунта?")) {
        await fetch('/api/logout', { method: 'POST' });
        window.location.href = 'index.html';
    }
}

// Автозапуск
document.addEventListener('DOMContentLoaded', updateAuthButtons);