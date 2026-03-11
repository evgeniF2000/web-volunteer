document.addEventListener('DOMContentLoaded', () => {
    // Ініцыялізацыя
    initNavigation();
    initForms();
    initAuth();
    // initMap(); // Больше не вызываем здесь - карта инициализируется при показе секции
    
    // Праверка аўтэнтыфікацыі
    checkAuthStatus();
});

// Ініцыялізацыя навігацыі
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-links a');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            showSection(targetId);
        });
    });
}

// Паказ секцыі
function showSection(sectionId) {
    // Хаваем усе секцыі
    document.querySelectorAll('section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Паказваем патрэбную секцыю
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.style.display = 'block';
        
        // Ініцыялізуем карту для формы падачы заявкі
        if (sectionId === 'help-request') {
            setTimeout(() => {
                initRequestMap();
            }, 100);
        }
        
        // Калі картка, ініцыялізуем яе
        if (sectionId === 'map-section') {
            setTimeout(() => {
                initFullMap();
            }, 100);
        }
        
        // Калі панэль валанцёра, абнаўляем стан
        if (sectionId === 'volunteer-panel') {
            updateVolunteerPanel();
        }
    }
    
    // Пракручваем да верху
    window.scrollTo(0, 0);
}

// Ініцыялізацыя формаў
function initForms() {
    // Форма рэгістрацыі валанцёра
    const volunteerForm = document.getElementById('volunteerForm');
    if (volunteerForm) {
        volunteerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleVolunteerFormSubmit();
        });
    }
    
    // Форма заявкі на дапамогу
    const helpRequestForm = document.getElementById('helpRequestForm');
    if (helpRequestForm) {
        helpRequestForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleHelpRequestFormSubmit();
        });
    }
}

// Апрацоўка формы валанцёра
function handleVolunteerFormSubmit() {
    const form = document.getElementById('volunteerForm');
    const formData = new FormData(form);
    
    const volunteerData = {
        name: formData.get('name'),
        phone: formData.get('phone'),
        age: formData.get('age'),
        motivation: formData.get('motivation'),
        skills: formData.get('skills'),
        hoursPerWeek: formData.get('hoursPerWeek'),
        email: formData.get('email') || ''
    };
    
    // Захоўваем у базу
    db.registerVolunteer(volunteerData);
    
    alert('Дзякуй за рэгістрацыю! Ваша заяўка будзе разгледжана.');
    form.reset();
    showSection('home');
}

// Апрацоўка формы на дапамогу
function handleHelpRequestFormSubmit() {
    const form = document.getElementById('helpRequestForm');
    const formData = new FormData(form);
    
    const requestData = {
        name: formData.get('name'),
        phone: formData.get('phone'),
        address: document.getElementById('mapAddress').value,
        type: document.getElementById('helpType').value,
        description: formData.get('description')
    };
    
    // Захоўваем у базу
    db.addHelpRequest(requestData);
    
    alert('Ваша заяўка адпраўлена! Валанцёры звяжуцца з вамі ў бліжэйшы час.');
    form.reset();
    showSection('home');
}

// Ініцыялізацыя аўтэнтыфікацыі
function initAuth() {
    // Кнопкі ў шапцы
    document.getElementById('loginBtn')?.addEventListener('click', () => showSection('volunteer-panel'));
    document.getElementById('registerBtn')?.addEventListener('click', () => showSection('volunteer-panel'));
    document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);
    
    // Формы ў панэлі
    document.getElementById('doLogin')?.addEventListener('click', handleLogin);
    document.getElementById('doRegister')?.addEventListener('click', handleRegister);
}

// Аўтэнтыфікацыя
function handleLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        alert('Калі ласка, увядзіце email і пароль');
        return;
    }
    
    const volunteer = db.authenticateVolunteer(email, password);
    
    if (volunteer) {
        alert('Паспяховая аўтэнтыфікацыя!');
        updateAuthUI(volunteer);
        updateVolunteerPanel();
    } else {
        alert('Няправільны email або пароль');
    }
}

// Рэгістрацыя
function handleRegister() {
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const phone = document.getElementById('regPhone').value;
    const password = document.getElementById('regPassword').value;
    const passwordConfirm = document.getElementById('regPasswordConfirm').value;
    const isVolunteer = document.getElementById('volunteerCheckbox').checked;
    
    if (!name || !email || !phone || !password) {
        alert('Калі ласка, запоўніце ўсе абавязковыя палі');
        return;
    }
    
    if (password !== passwordConfirm) {
        alert('Паролі не супадаюць');
        return;
    }
    
    if (isVolunteer) {
        const volunteerData = {
            name,
            email,
            phone,
        };
        
        db.registerVolunteer(volunteerData);
        alert('Рэгістрацыя прайшла паспяхова! Цяпер вы можаце ўвайсці ў сістэму.');
    } else {
        alert('Рэгістрацыя для звычайных карыстальнікаў будзе даступная пазней.');
    }
}

// Выход
function handleLogout() {
    db.logout();
    updateAuthUI(null);
    showSection('home');
}

// Абнаўленне інтэрфейсу аўтэнтыфікацыі
function updateAuthUI(volunteer) {
    const authButtons = document.querySelector('.auth-buttons');
    const userMenu = document.querySelector('.user-menu');
    
    if (volunteer) {
        // Паказваем меню карыстальніка
        document.getElementById('userName').textContent = volunteer.name;
        authButtons.style.display = 'none';
        userMenu.style.display = 'flex';
    } else {
        // Паказваем кнопкі ўваходу/рэгістрацыі
        authButtons.style.display = 'flex';
        userMenu.style.display = 'none';
    }
}

// Праверка стану аўтэнтыфікацыі
function checkAuthStatus() {
    const currentUser = db.getCurrentUser();
    if (currentUser) {
        updateAuthUI(currentUser);
    }
}

// Абнаўленне панэлі валанцёра
function updateVolunteerPanel() {
    const currentUser = db.getCurrentUser();
    
    if (currentUser) {
        // Паказваем заявкі
        document.getElementById('authSection').style.display = 'none';
        document.getElementById('requestsSection').style.display = 'block';
        loadRequests();
    } else {
        // Паказваем форму аўтэнтыфікацыі
        document.getElementById('authSection').style.display = 'block';
        document.getElementById('requestsSection').style.display = 'none';
    }
}

// Загрузка заявак
function loadRequests() {
    const requestsList = document.getElementById('requestsList');
    const requests = db.getPendingRequests();
    
    if (requests.length === 0) {
        requestsList.innerHTML = '<p>Няма актуальных заявак на дапамогу.</p>';
        return;
    }
    
    let html = '<h4>Актуальныя заяўкі:</h4>';
    
    requests.forEach(request => {
        html += `
            <div class="request-item" data-id="${request.id}">
                <h4>${request.name} - ${APP_CONFIG.HELP_TYPE_NAMES[request.type]}</h4>
                <p><strong>Тэлефон:</strong> ${request.phone}</p>
                <p><strong>Адрас:</strong> ${request.address}</p>
                <p><strong>Апісанне:</strong> ${request.description}</p>
                <button class="complete-btn" onclick="completeRequest('${request.id}')">Пазначыць як выкананае</button>
            </div>
        `;
    });
    
    requestsList.innerHTML = html;
}

// Азнаёмленне заявкі як выкананай
function completeRequest(requestId) {
    if (confirm('Вы ўпэўнены, што заяўка выканана?')) {
        db.completeRequest(requestId);
        loadRequests();
        alert('Заяўка пазначана як выкананая');
    }
}

// Ініцыялізацыя карты ў форме падачы заявкі
function initRequestMap() {
    const mapElement = document.getElementById('map');
    
    // Калі карта ўжо ініцыялізавана, не рабім нічога
    if (!mapElement || mapElement._leaflet_id) return;
    
    const map = L.map('map').setView([APP_CONFIG.VITEBSK_CENTER.lat, APP_CONFIG.VITEBSK_CENTER.lng], APP_CONFIG.DEFAULT_ZOOM);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    
    // Маркер па змаўчанні
    let marker = L.marker([APP_CONFIG.VITEBSK_CENTER.lat, APP_CONFIG.VITEBSK_CENTER.lng]).addTo(map);
    
    // Клік па карце
    map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        
        // Абнаўляем маркер
        marker.setLatLng([lat, lng]);
        
        // Абнаўляем адрас у форме
        document.getElementById('mapAddress').value = `Каардынаты: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    });
}

// Ініцыялізацыя поўнай карты
function initFullMap() {
    const mapElement = document.getElementById('fullMap');
    if (!mapElement || mapElement._leaflet_id) return;
    
    const map = L.map('fullMap').setView([APP_CONFIG.VITEBSK_CENTER.lat, APP_CONFIG.VITEBSK_CENTER.lng], APP_CONFIG.DEFAULT_ZOOM);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    
    // Дадаем тэставыя маркеры
    APP_CONFIG.TEST_LOCATIONS.forEach(location => {
        L.marker([location.lat, location.lng])
            .addTo(map)
            .bindPopup(location.name);
    });
}

// Экспарт функцый для глабальнага доступу
window.completeRequest = completeRequest;