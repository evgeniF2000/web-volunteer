import { destroyAllMaps } from './map.js';

// Показ секции
export function showSection(sectionId) {
    // Уничтожаем все карты перед сменой секции
    destroyAllMaps();
    
    // Скрываем все секции
    document.querySelectorAll('section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Показываем нужную секцию
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.style.display = 'block';
        
        // Специальная логика для некоторых секций
        if (sectionId === 'volunteer-panel') {
            const currentUser = JSON.parse(localStorage.getItem('currentUser_v2'));
            if (currentUser) {
                // Если пользователь авторизован, показываем заявки
                const authSection = document.getElementById('authSection');
                const requestsSection = document.getElementById('requestsSection');
                if (authSection && requestsSection) {
                    authSection.style.display = 'none';
                    requestsSection.style.display = 'block';
                }
            } else {
                // Иначе показываем форму входа
                const authSection = document.getElementById('authSection');
                const requestsSection = document.getElementById('requestsSection');
                if (authSection && requestsSection) {
                    authSection.style.display = 'block';
                    requestsSection.style.display = 'none';
                }
            }
        }
        
        // Инициализируем карту если нужно
        if (sectionId === 'help-request') {
            setTimeout(() => {
                if (typeof window.initMap === 'function') {
                    window.initMap();
                }
            }, 100);
        }
    }
    
    // Прокручиваем до верха
    window.scrollTo(0, 0);
}

// Инициализация навигации
export function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            showSection(targetId);
        });
    });
}