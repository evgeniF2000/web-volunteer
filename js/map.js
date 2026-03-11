import { APP_CONFIG } from './constants.js';
import { db } from './database.js';

// Глобальная переменная для хранения карт
let maps = {
    requestMap: null,
    volunteerMap: null
};

// Инициализация карты для подачи заявки
export function initMap() {
    const mapElement = document.getElementById('map');
    if (!mapElement) return; // Элемент не существует - выходим
    
    if (mapElement.dataset.initialized) return; // Уже инициализирована
    
    // Загружаем Яндекс.Карты
    loadYandexMaps().then(() => {
        initYandexMapRequest();
        mapElement.dataset.initialized = 'true';
    }).catch(error => {
        console.error('Ошибка загрузки Яндекс.Карт:', error);
        if (mapElement) {
            mapElement.innerHTML = '<p class="error">Не удалось загрузить карту. Проверьте подключение к интернету.</p>';
        }
    });
}

// Инициализация карты для волонтёров
export function initVolunteerMap() {
    const mapElement = document.getElementById('volunteerMap');
    if (!mapElement) return; // Элемент не существует - выходим
    
    // Очищаем карту перед пересозданием
    mapElement.innerHTML = '';
    mapElement.dataset.initialized = '';
    
    loadYandexMaps().then(() => {
        initYandexVolunteerMap();
        mapElement.dataset.initialized = 'true';
    }).catch(error => {
        console.error('Ошибка загрузки Яндекс.Карт:', error);
        mapElement.innerHTML = '<p class="error">Не удалось загрузить карту. Проверьте подключение к интернету.</p>';
    });
}

// Загрузка API Яндекс.Карт
function loadYandexMaps() {
    return new Promise((resolve, reject) => {
        if (typeof ymaps !== 'undefined') {
            resolve();
            return;
        }
        
        // Проверяем, не загружается ли уже скрипт
        const existingScript = document.querySelector('script[src*="api-maps.yandex.ru"]');
        if (existingScript) {
            existingScript.onload = () => {
                if (typeof ymaps !== 'undefined') {
                    ymaps.ready(resolve);
                } else {
                    reject(new Error('ymaps не загружен'));
                }
            };
            return;
        }
        
        const script = document.createElement('script');
        script.src = `https://api-maps.yandex.ru/2.1/?apikey=${APP_CONFIG.YANDEX_MAPS_API_KEY}&lang=ru_RU`;
        script.async = true;
        script.onload = () => {
            if (typeof ymaps !== 'undefined') {
                ymaps.ready(resolve);
            } else {
                reject(new Error('ymaps не загружен'));
            }
        };
        script.onerror = () => reject(new Error('Ошибка загрузки API Яндекс.Карт'));
        document.head.appendChild(script);
    });
}

// Карта для подачи заявки с геокодированием
function initYandexMapRequest() {
    ymaps.ready(() => {
        const mapElement = document.getElementById('map');
        if (!mapElement) return;
        
        // Проверяем, не уничтожена ли уже карта
        if (maps.requestMap && maps.requestMap.destroy) {
            try {
                maps.requestMap.destroy();
            } catch (e) {
                console.warn('Ошибка уничтожения старой карты:', e);
            }
        }
        
        const map = new ymaps.Map('map', {
            center: [APP_CONFIG.VITEBSK_CENTER.lat, APP_CONFIG.VITEBSK_CENTER.lng],
            zoom: APP_CONFIG.DEFAULT_ZOOM,
            controls: ['zoomControl', 'fullscreenControl', 'geolocationControl']
        });
        
        maps.requestMap = map;
        
        let marker = new ymaps.Placemark([APP_CONFIG.VITEBSK_CENTER.lat, APP_CONFIG.VITEBSK_CENTER.lng], {
            hintContent: 'Выберите место помощи',
            balloonContent: 'Адрес для помощи'
        }, {
            preset: 'islands#redDotIcon',
            draggable: true
        });
        
        map.geoObjects.add(marker);
        
        // Обновление при перетаскивании маркера
        marker.events.add('dragend', function (e) {
            const coords = marker.geometry.getCoordinates();
            updateAddressField(coords);
        });
        
        // Обновление при клике на карту
        map.events.add('click', function (e) {
            const coords = e.get('coords');
            marker.geometry.setCoordinates(coords);
            updateAddressField(coords);
        });
        
        // Кнопка геолокации
        const geolocationControl = map.controls.get('geolocationControl');
        if (geolocationControl) {
            geolocationControl.events.add('locationchange', function (e) {
                const coords = e.get('position');
                marker.geometry.setCoordinates(coords);
                updateAddressField(coords);
            });
        }
        
        // Функция обновления адреса с геокодированием
        function updateAddressField(coords) {
            // Сохраняем координаты в скрытое поле
            const coordinatesInput = document.getElementById('coordinatesInput');
            if (coordinatesInput) {
                coordinatesInput.value = JSON.stringify(coords);
            }
            
            // Геокодируем координаты в адрес
            ymaps.geocode(coords).then(function (res) {
                const address = res.geoObjects.get(0);
                if (address) {
                    const addressText = address.getAddressLine();
                    const addressInput = document.getElementById('mapAddress');
                    if (addressInput) {
                        addressInput.value = addressText;
                    }
                } else {
                    const addressInput = document.getElementById('mapAddress');
                    if (addressInput) {
                        addressInput.value = `Координаты: ${coords[0].toFixed(5)}, ${coords[1].toFixed(5)}`;
                    }
                }
            }).catch(function (error) {
                console.error('Ошибка геокодирования:', error);
                const addressInput = document.getElementById('mapAddress');
                if (addressInput) {
                    addressInput.value = `Координаты: ${coords[0].toFixed(5)}, ${coords[1].toFixed(5)}`;
                }
            });
        }
    });
}

// Карта для волонтёров
function initYandexVolunteerMap() {
    ymaps.ready(() => {
        const mapElement = document.getElementById('volunteerMap');
        if (!mapElement) return;
        
        // Проверяем, не уничтожена ли уже карта
        if (maps.volunteerMap && maps.volunteerMap.destroy) {
            try {
                maps.volunteerMap.destroy();
            } catch (e) {
                console.warn('Ошибка уничтожения старой карты:', e);
            }
        }
        
        const map = new ymaps.Map('volunteerMap', {
            center: [APP_CONFIG.VITEBSK_CENTER.lat, APP_CONFIG.VITEBSK_CENTER.lng],
            zoom: APP_CONFIG.VOLUNTEER_MAP_ZOOM,
            controls: ['zoomControl', 'fullscreenControl', 'searchControl', 'typeSelector']
        });
        
        maps.volunteerMap = map;
        
        const requests = db.getPendingRequests();
        const placemarks = [];
        
        requests.forEach(request => {
            if (request.coordinates) {
                const coords = request.coordinates;
                const color = APP_CONFIG.MARKER_COLORS[request.type] || 'islands#redDotIcon';
                const typeName = APP_CONFIG.HELP_TYPE_NAMES[request.type] || 'Помощь';
                
                // Формируем контент балуна
                let balloonContent = `
                    <div class="balloon-content" style="max-width: 300px; font-family: Arial, sans-serif;">
                        <h3 style="margin: 0 0 8px 0; color: #333;">${request.name}</h3>
                        <p style="margin: 4px 0; font-size: 13px;"><strong>Тип:</strong> ${typeName}</p>
                        <p style="margin: 4px 0; font-size: 13px;"><strong>Адрес:</strong> ${request.address}</p>
                        <p style="margin: 4px 0; font-size: 13px;"><strong>Телефон:</strong> ${request.phone}</p>
                        <p style="margin: 4px 0; font-size: 12px;"><strong>Описание:</strong> ${request.description.substring(0, 100)}${request.description.length > 100 ? '...' : ''}</p>
                `;
                
                if (request.photo) {
                    balloonContent += `<div style="margin-top: 8px;"><img src="${request.photo}" alt="Фото" style="max-width: 100px; max-height: 100px; border-radius: 4px;"></div>`;
                }
                
                balloonContent += `
                    <div style="margin-top: 10px; text-align: center;">
                        <button onclick="window.completeRequest('${request.id}')" 
                                style="background: #4CAF50; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 12px;">
                            ✅ Выполнено
                        </button>
                    </div>
                </div>
                `;
                
                const placemark = new ymaps.Placemark(coords, {
                    hintContent: `${typeName}: ${request.name}`,
                    balloonContent: balloonContent
                }, {
                    preset: color,
                    iconColor: '#000'
                });
                
                placemarks.push(placemark);
                map.geoObjects.add(placemark);
            }
        });
        
        // Если есть метки, настраиваем вид карты для охвата всех меток
        if (placemarks.length > 0) {
            try {
                const bounds = ymaps.util.bounds.fromPoints(placemarks.map(p => p.geometry.getCoordinates()));
                map.setBounds(bounds, {
                    checkZoomRange: true,
                    zoomMargin: 30
                });
            } catch (e) {
                console.warn('Ошибка установки границ карты:', e);
            }
        }
        
        // Добавляем легенду
        const legend = document.createElement('div');
        legend.style.cssText = `
            position: absolute;
            bottom: 15px;
            right: 15px;
            background: white;
            padding: 10px;
            border-radius: 6px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.25);
            font-family: Arial, sans-serif;
            z-index: 1000;
            max-width: 220px;
        `;
        legend.innerHTML = `
            <p style="font-weight: bold; margin: 0 0 8px 0; color: #333; font-size: 13px;">Легенда заявок:</p>
            <div style="display: flex; align-items: center; margin-bottom: 5px;">
                <div style="width: 14px; height: 14px; background: #ff5252; border-radius: 50%; margin-right: 8px;"></div>
                <span style="font-size: 12px;">Питание</span>
            </div>
            <div style="display: flex; align-items: center; margin-bottom: 5px;">
                <div style="width: 14px; height: 14px; background: #2196f3; border-radius: 50%; margin-right: 8px;"></div>
                <span style="font-size: 12px;">Медицина</span>
            </div>
            <div style="display: flex; align-items: center; margin-bottom: 5px;">
                <div style="width: 14px; height: 14px; background: #ff9800; border-radius: 50%; margin-right: 8px;"></div>
                <span style="font-size: 12px;">Бытовая помощь</span>
            </div>
            <div style="display: flex; align-items: center;">
                <div style="width: 14px; height: 14px; background: #4caf50; border-radius: 50%; margin-right: 8px;"></div>
                <span style="font-size: 12px;">Психологическая поддержка</span>
            </div>
        `;
        
        const container = map.container.getElement();
        if (container) {
            container.appendChild(legend);
        }
    });
}

// Экспортируем функции для глобального доступа
window.initVolunteerMap = initVolunteerMap;

// Функция для безопасного уничтожения всех карт
export function destroyAllMaps() {
    if (maps.requestMap && maps.requestMap.destroy) {
        try {
            maps.requestMap.destroy();
        } catch (e) {
            console.warn('Ошибка уничтожения карты заявки:', e);
        }
    }
    
    if (maps.volunteerMap && maps.volunteerMap.destroy) {
        try {
            maps.volunteerMap.destroy();
        } catch (e) {
            console.warn('Ошибка уничтожения карты волонтёров:', e);
        }
    }
    
    maps = {
        requestMap: null,
        volunteerMap: null
    };
}