// Константы приложения

export const APP_CONFIG = {
    // Координаты центра Витебска
    VITEBSK_CENTER: {
        lat: 55.1871,
        lng: 30.2097
    },
    
    // Масштаб карты по умолчанию
    DEFAULT_ZOOM: 14,
    
    // Масштаб карты для волонтёров
    VOLUNTEER_MAP_ZOOM: 12,
    
    // URL API
    API_BASE_URL: 'https://api.vitebsk-help.ru',
    
    // Ключи для LocalStorage
    STORAGE_KEYS: {
        VOLUNTEERS: 'volunteers_v2',
        HELP_REQUESTS: 'helpRequests_v2',
        CURRENT_USER: 'currentUser_v2'
    },
    
    // Типы помощи
    HELP_TYPES: {
        FOOD: 'food',
        MEDICAL: 'medical',
        HOUSEHOLD: 'household',
        PSYCHOLOGICAL: 'psychological',
        OTHER: 'other'
    },
    
    // Названия типов помощи на русском
    HELP_TYPE_NAMES: {
        food: 'Питание',
        medical: 'Медицинская помощь',
        household: 'Бытовая помощь',
        psychological: 'Психологическая поддержка',
        other: 'Другое'
    },
    
    // Цвета меток для разных типов помощи
    MARKER_COLORS: {
        food: 'islands#redDotIcon',
        medical: 'islands#blueDotIcon',
        household: 'islands#orangeDotIcon',
        psychological: 'islands#greenDotIcon',
        other: 'islands#violetDotIcon'
    },
    
    // API ключ Яндекс.Карт (замените на свой!)
    YANDEX_MAPS_API_KEY: '96a85891-5ce8-471b-8c7d-20caead393cd' // ← ЗАМЕНИТЕ НА СВОЙ КЛЮЧ!
};