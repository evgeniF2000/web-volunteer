import { db } from './database.js';
import { showSection } from './navigation.js'; // ← Импортируем из navigation.js

// Инициализация форм
export function initForms() {
    // Форма регистрации волонтёра
    const volunteerForm = document.getElementById('volunteerForm');
    if (volunteerForm) {
        volunteerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleVolunteerFormSubmit();
        });
    }
    
    // Форма заявки на помощь
    const helpRequestForm = document.getElementById('helpRequestForm');
    if (helpRequestForm) {
        helpRequestForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleHelpRequestFormSubmit();
        });
        
        // Предпросмотр фото
        const photoInput = document.getElementById('photoInput');
        const photoPreview = document.getElementById('photoPreview');
        
        if (photoInput && photoPreview) {
            photoInput.addEventListener('change', function(e) {
                photoPreview.innerHTML = '';
                
                if (this.files && this.files[0]) {
                    const reader = new FileReader();
                    
                    reader.onload = function(event) {
                        const img = document.createElement('img');
                        img.src = event.target.result;
                        img.alt = 'Предпросмотр фото';
                        photoPreview.appendChild(img);
                    };
                    
                    reader.readAsDataURL(this.files[0]);
                }
            });
        }
    }
    
    // Вкладки в панели волонтёра
    document.querySelectorAll('.tab-btn').forEach(button => {
        button.addEventListener('click', () => {
            // Убираем активный класс у всех кнопок
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Добавляем активный класс текущей кнопке
            button.classList.add('active');
            
            // Скрываем все контенты вкладок
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            
            // Показываем нужный контент
            const tabId = button.dataset.tab;
            document.getElementById(`${tabId}Tab`).classList.add('active');
            
            // Если выбрана карта, инициализируем её
            if (tabId === 'map') {
                setTimeout(() => {
                    if (typeof window.initVolunteerMap === 'function') {
                        window.initVolunteerMap();
                    }
                }, 100);
            }
        });
    });
}

// Обработка формы волонтёра
async function handleVolunteerFormSubmit() {
    const form = document.getElementById('volunteerForm');
    const formData = new FormData(form);
    
    try {
        const volunteerData = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            age: formData.get('age'),
            motivation: formData.get('motivation'),
            skills: formData.get('skills'),
            hoursPerWeek: formData.get('hoursPerWeek'),
            password: formData.get('password')
        };
        
        db.registerVolunteer(volunteerData);
        
        alert('Спасибо за регистрацию! Ваша заявка будет рассмотрена.');
        form.reset();
        showSection('home');
    } catch (error) {
        alert('Ошибка регистрации: ' + error.message);
    }
}

// Обработка формы на помощь
async function handleHelpRequestFormSubmit() {
    const form = document.getElementById('helpRequestForm');
    const formData = new FormData(form);
    const photoFile = document.getElementById('photoInput').files[0];
    
    try {
        const requestData = {
            name: formData.get('name'),
            phone: formData.get('phone'),
            address: formData.get('address'),
            type: formData.get('type'),
            description: formData.get('description')
        };
        
        // Добавляем координаты если они есть в адресе
        const addressValue = formData.get('address');
        const coordsMatch = addressValue.match(/Координаты:\s*([0-9.]+),\s*([0-9.]+)/);
        if (coordsMatch) {
            requestData.coordinates = [parseFloat(coordsMatch[1]), parseFloat(coordsMatch[2])];
        }
        
        await db.addHelpRequest(requestData, photoFile);
        
        alert('Ваша заявка отправлена! Волонтёры свяжутся с вами в ближайшее время.');
        form.reset();
        document.getElementById('photoPreview').innerHTML = '';
        showSection('home');
    } catch (error) {
        alert('Ошибка отправки заявки: ' + error.message);
    }
}
