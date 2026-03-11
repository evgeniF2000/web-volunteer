import { APP_CONFIG } from './constants.js';

export class VolunteerDatabase {
    constructor() {
        this.initializeStorage();
    }

    // Инициализация хранилища
    initializeStorage() {
        // Инициализация волонтёров
        if (!localStorage.getItem(APP_CONFIG.STORAGE_KEYS.VOLUNTEERS)) {
            localStorage.setItem(APP_CONFIG.STORAGE_KEYS.VOLUNTEERS, JSON.stringify([]));
        }
        
        // Инициализация заявок (тестовые данные с координатами и фото)
        if (!localStorage.getItem(APP_CONFIG.STORAGE_KEYS.HELP_REQUESTS)) {
            const testRequests = [
                {
                    id: 'req1',
                    name: 'Иван Иванов',
                    phone: '+375 (29) 111-22-33',
                    address: 'ул. Ленина, 15',
                    coordinates: [55.1912, 30.1878],
                    type: 'food',
                    description: 'Нужна помощь с продуктами питания. Пожилой человек, не может самостоятельно покупать.',
                    photo: 'https://images.unsplash.com/photo-1547592165-6a67963c8676?q=80&w=200&h=200&fit=crop',
                    status: 'pending',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'req2',
                    name: 'Мария Козловская',
                    phone: '+375 (212) 444-55-66',
                    address: 'Пр. Победителей, 30',
                    coordinates: [55.1756, 30.2245],
                    type: 'medical',
                    description: 'Нужно сопровождение в больницу на осмотр. Возраст 78 лет.',
                    photo: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=200&h=200&fit=crop',
                    status: 'pending',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'req3',
                    name: 'Александр Петров',
                    phone: '+375 (29) 777-88-99',
                    address: 'ул. Советская, 42',
                    coordinates: [55.1998, 30.1956],
                    type: 'household',
                    description: 'Нужна помощь с ремонтом крана на кухне. Протечка уже 2 дня.',
                    photo: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=200&h=200&fit=crop',
                    status: 'pending',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'req4',
                    name: 'Елена Сидорова',
                    phone: '+375 (29) 333-44-55',
                    address: 'ул. Кирова, 8',
                    coordinates: [55.1830, 30.2100],
                    type: 'psychological',
                    description: 'Нужна психологическая поддержка. Одинокая пенсионерка, потеряла мужа.',
                    status: 'pending',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'req5',
                    name: 'Николай Васильев',
                    phone: '+375 (212) 666-77-88',
                    address: 'ул. Чехова, 22',
                    coordinates: [55.1920, 30.2300],
                    type: 'other',
                    description: 'Нужна помощь с оформлением документов в соцзащите. Не разбираюсь в бумагах.',
                    photo: 'https://images.unsplash.com/photo-1551650975-87de4be99366?q=80&w=200&h=200&fit=crop',
                    status: 'pending',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem(APP_CONFIG.STORAGE_KEYS.HELP_REQUESTS, JSON.stringify(testRequests));
        }
    }

    // Регистрация волонтёра с хэшированием пароля (упрощённое)
    registerVolunteer(volunteerData) {
        const volunteers = JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.VOLUNTEERS)) || [];
        
        // Проверка на существующего пользователя
        const existing = volunteers.find(v => v.email === volunteerData.email);
        if (existing) {
            throw new Error('Пользователь с таким email уже существует');
        }
        
        const volunteer = {
            id: 'vol_' + Date.now(),
            name: volunteerData.name,
            email: volunteerData.email,
            phone: volunteerData.phone,
            age: volunteerData.age,
            motivation: volunteerData.motivation,
            skills: volunteerData.skills,
            hoursPerWeek: volunteerData.hoursPerWeek,
            password: this.hashPassword(volunteerData.password), // Сохраняем хэш пароля
            registeredAt: new Date().toISOString(),
            isActive: true
        };
        
        volunteers.push(volunteer);
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.VOLUNTEERS, JSON.stringify(volunteers));
        
        return volunteer;
    }

    // Хэширование пароля (упрощённое для демо)
    hashPassword(password) {
        return btoa(password); // Base64 encoding для демо (в продакшене использовать bcrypt)
    }

    // Проверка пароля
    verifyPassword(inputPassword, storedHash) {
        return btoa(inputPassword) === storedHash;
    }

    // Аутентификация волонтёра
    authenticateVolunteer(email, password) {
        const volunteers = JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.VOLUNTEERS)) || [];
        const volunteer = volunteers.find(v => v.email === email);
        
        if (volunteer && this.verifyPassword(password, volunteer.password)) {
            // Создаём копию без пароля для сохранения в сессию
            const { password, ...userWithoutPassword } = volunteer;
            localStorage.setItem(APP_CONFIG.STORAGE_KEYS.CURRENT_USER, JSON.stringify(userWithoutPassword));
            return userWithoutPassword;
        }
        
        return null;
    }

    // Выход из системы
    logout() {
        localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.CURRENT_USER);
    }

    // Получение текущего пользователя
    getCurrentUser() {
        const user = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.CURRENT_USER);
        return user ? JSON.parse(user) : null;
    }

    // Добавление заявки на помощь с фото
    async addHelpRequest(requestData, photoFile = null) {
        const requests = JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.HELP_REQUESTS)) || [];
        
        // Обработка фото
        let photoUrl = null;
        if (photoFile) {
            photoUrl = await this.convertImageToBase64(photoFile);
        }
        
        // Используем координаты из запроса или генерируем случайные
        const coordinates = requestData.coordinates || [
            APP_CONFIG.VITEBSK_CENTER.lat + (Math.random() - 0.5) * 0.03,
            APP_CONFIG.VITEBSK_CENTER.lng + (Math.random() - 0.5) * 0.03
        ];
        
        const request = {
            id: 'req_' + Date.now(),
            ...requestData,
            coordinates,
            photo: photoUrl || requestData.photo || null,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        
        requests.push(request);
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.HELP_REQUESTS, JSON.stringify(requests));
        
        return request;
    }

    // Конвертация изображения в Base64
    convertImageToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    }

    // Получение всех заявок
    getAllRequests() {
        return JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.HELP_REQUESTS)) || [];
    }

    // Получение необработанных заявок
    getPendingRequests() {
        const requests = this.getAllRequests();
        return requests.filter(req => req.status === 'pending');
    }

    // Отметка заявки как выполненной
    completeRequest(requestId) {
        const requests = this.getAllRequests();
        const requestIndex = requests.findIndex(req => req.id === requestId);
        
        if (requestIndex !== -1) {
            requests[requestIndex].status = 'completed';
            requests[requestIndex].completedAt = new Date().toISOString();
            localStorage.setItem(APP_CONFIG.STORAGE_KEYS.HELP_REQUESTS, JSON.stringify(requests));
            return true;
        }
        
        return false;
    }

    // Получение всех волонтёров
    getAllVolunteers() {
        return JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.VOLUNTEERS)) || [];
    }

    // Очистка кэша - удаление выполненных заявок старше 30 дней
    clearCache(daysOld = 30) {
        const requests = this.getAllRequests();
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysOld);
        
        const filteredRequests = requests.filter(req => {
            if (req.status === 'completed') {
                const completedDate = new Date(req.completedAt || req.createdAt);
                return completedDate > cutoffDate;
            }
            return true; // Оставляем все не выполненные заявки
        });
        
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.HELP_REQUESTS, JSON.stringify(filteredRequests));
        return requests.length - filteredRequests.length; // Возвращаем количество удалённых
    }

    // Полная очистка всех данных (для администраторов)
    clearAllData() {
        localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.VOLUNTEERS);
        localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.HELP_REQUESTS);
        localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.CURRENT_USER);
        this.initializeStorage(); // Инициализируем заново
    }
}

export const db = new VolunteerDatabase();