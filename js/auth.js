import { db } from './database.js';
import { APP_CONFIG } from './constants.js';
import { showSection } from './navigation.js';

export function initAuth() {
    // Кнопки в шапке
    document.getElementById('loginBtn')?.addEventListener('click', () => {
        showSection('volunteer-panel');
        setTimeout(() => {
            document.getElementById('authSection')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    });
    
    document.getElementById('registerBtn')?.addEventListener('click', () => {
        showSection('volunteer-panel');
        setTimeout(() => {
            document.getElementById('authSection')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    });
    
    document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);
    
    // Формы в панели
    document.getElementById('doLogin')?.addEventListener('click', handleLogin);
    document.getElementById('doRegister')?.addEventListener('click', handleRegister);
    
    // Кнопка очистки кэша (для администраторов)
    document.getElementById('clearCacheBtn')?.addEventListener('click', handleClearCache);
}

// Аутентификация
export function handleLogin() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        alert('Пожалуйста, введите email и пароль');
        return;
    }
    
    const volunteer = db.authenticateVolunteer(email, password);
    
    if (volunteer) {
        alert('Успешная аутентификация!');
        updateAuthUI(volunteer);
        updateVolunteerPanel();
        // Инициализируем карту после входа
        setTimeout(() => {
            if (typeof window.initVolunteerMap === 'function') {
                window.initVolunteerMap();
            }
        }, 300);
    } else {
        alert('Неверный email или пароль');
    }
}

// Регистрация
export function handleRegister() {
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const phone = document.getElementById('regPhone').value.trim();
    const password = document.getElementById('regPassword').value;
    const passwordConfirm = document.getElementById('regPasswordConfirm').value;
    
    if (!name || !email || !phone || !password) {
        alert('Пожалуйста, заполните все обязательные поля');
        return;
    }
    
    // Валидация email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Неверный формат email');
        return;
    }
    
    if (password.length < 6) {
        alert('Пароль должен содержать минимум 6 символов');
        return;
    }
    
    if (password !== passwordConfirm) {
        alert('Пароли не совпадают');
        return;
    }
    
    try {
        const volunteerData = {
            name,
            email,
            phone,
            age: 18, // Возраст по умолчанию для демо
            motivation: 'Хочу помогать людям',
            skills: 'Базовые навыки',
            hoursPerWeek: '5-10',
            password
        };
        
        db.registerVolunteer(volunteerData);
        alert('Регистрация прошла успешно! Теперь вы можете войти в систему.');
        
        // Очищаем форму
        document.getElementById('regName').value = '';
        document.getElementById('regEmail').value = '';
        document.getElementById('regPhone').value = '';
        document.getElementById('regPassword').value = '';
        document.getElementById('regPasswordConfirm').value = '';
    } catch (error) {
        alert(error.message);
    }
}

// Выход
export function handleLogout() {
    db.logout();
    updateAuthUI(null);
    showSection('home');
    
    // Скрываем панель заявок
    document.getElementById('authSection').style.display = 'block';
    document.getElementById('requestsSection').style.display = 'none';
}

// Обновление интерфейса аутентификации
export function updateAuthUI(volunteer) {
    const authButtons = document.querySelector('.auth-buttons');
    const userMenu = document.querySelector('.user-menu');
    
    if (volunteer) {
        document.getElementById('userName').textContent = volunteer.name;
        authButtons.style.display = 'none';
        userMenu.style.display = 'flex';
    } else {
        authButtons.style.display = 'flex';
        userMenu.style.display = 'none';
    }
}

// Проверка состояния аутентификации при загрузке
export function checkAuthStatus() {
    const currentUser = db.getCurrentUser();
    if (currentUser) {
        updateAuthUI(currentUser);
    }
}

// Обновление панели волонтёра
export function updateVolunteerPanel() {
    const currentUser = db.getCurrentUser();
    
    if (currentUser) {
        document.getElementById('authSection').style.display = 'none';
        document.getElementById('requestsSection').style.display = 'block';
        loadRequests();
    } else {
        document.getElementById('authSection').style.display = 'block';
        document.getElementById('requestsSection').style.display = 'none';
    }
}

// Загрузка заявок
export function loadRequests() {
    const requestsList = document.getElementById('requestsList');
    const requests = db.getPendingRequests();
    
    if (requests.length === 0) {
        requestsList.innerHTML = `
            <div style="text-align: center; padding: 30px;">
                <h4>Нет актуальных заявок на помощь</h4>
                <p style="color: #666; margin-top: 10px;">Все заявки выполнены или ещё не поступили</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
            <h4>Актуальные заявки (${requests.length})</h4>
            <button id="clearCacheBtn" style="background: #ff9800; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 12px;">
                🗑️ Очистить кэш
            </button>
        </div>
    `;
    
    requests.forEach(request => {
        const typeName = APP_CONFIG.HELP_TYPE_NAMES[request.type] || 'Неизвестно';
        const typeClass = request.type;
        
        html += `
            <div class="request-item" data-id="${request.id}">
                <h4>
                    ${request.name}
                    <span class="type-badge ${typeClass}">${typeName}</span>
                </h4>
                <p><strong>📞 Телефон:</strong> ${request.phone}</p>
                <p><strong>📍 Адрес:</strong> ${request.address}</p>
                <p><strong>📝 Описание:</strong> ${request.description}</p>
                ${request.photo ? `<img src="${request.photo}" alt="Фото заявки" class="photo-thumb">` : ''}
                <button class="complete-btn" onclick="window.completeRequest('${request.id}')">
                    ✅ Отметить как выполненное
                </button>
            </div>
        `;
    });
    
    requestsList.innerHTML = html;
}

// Глобальная функция для отметки заявки (для кнопок в карте)
window.completeRequest = function(requestId) {
    if (confirm('Вы уверены, что заявка выполнена?')) {
        db.completeRequest(requestId);
        loadRequests();
        // Обновляем карту
        if (typeof window.initVolunteerMap === 'function') {
            window.initVolunteerMap();
        }
        alert('Заявка отмечена как выполненная');
    }
};

// Очистка кэша
function handleClearCache() {
    if (confirm('Очистить кэш? Будут удалены выполненные заявки старше 30 дней.')) {
        const deletedCount = db.clearCache(30);
        alert(`Очищено ${deletedCount} старых заявок`);
        loadRequests();
        if (typeof window.initVolunteerMap === 'function') {
            window.initVolunteerMap();
        }
    }
}