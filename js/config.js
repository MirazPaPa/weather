/**
 * Configuration for Weather App
 */

const CONFIG = {
    // WeatherAPI Configuration
    API_BASE_URL: 'https://api.weatherapi.com/v1',
    API_KEY: '560e1a6421c843d68f2175946262003', // Replace with your actual API key
    
    // Default Location
    DEFAULT_LOCATION: {
        city: 'London',
        lat: 51.5074,
        lon: -0.1278
    },
    
    // Temperature Units
    TEMP_UNIT: 'C', // 'C' for Celsius or 'F' for Fahrenheit
    WIND_UNIT: 'kmh', // 'kmh' or 'mph'
    
    // Cache Duration (5 minutes in milliseconds)
    CACHE_DURATION: 5 * 60 * 1000,
    
    // Storage Keys
    STORAGE_KEYS: {
        LOCATIONS: 'weather_app_locations',
        DEFAULT_LOCATION_ID: 'weather_app_default_location',
        DARK_MODE: 'weather_app_dark_mode',
        LAST_WEATHER_CACHE: 'weather_app_cache'
    },
    
    // UI Constants
    DEBOUNCE_DELAY: 300, // milliseconds
    FORECAST_DAYS: 7,
    FORECAST_HOURS: 24,
    
    // Weather Icons Mapping
    WEATHER_ICONS: {
        'clear': '☀️',
        'partly cloudy': '⛅',
        'cloudy': '☁️',
        'overcast': '☁️',
        'light rain': '🌦️',
        'moderate rain': '🌧️',
        'heavy rain': '⛈️',
        'rain': '🌧️',
        'thunderstorm': '⛈️',
        'snow': '❄️',
        'sleet': '🌨️',
        'mist': '🌫️',
        'fog': '🌫️',
        'drizzle': '🌦️',
        'patchy rain': '🌦️'
    },
    
    // Error Messages
    ERRORS: {
        GEOLOCATION_DENIED: 'Location access denied. Using default location.',
        GEOLOCATION_UNAVAILABLE: 'Geolocation unavailable. Using default location.',
        API_ERROR: 'Unable to fetch weather data. Please try again.',
        INVALID_LOCATION: 'Location not found. Please try another search.',
        NETWORK_ERROR: 'Network error. Please check your internet connection.',
        NO_FORECAST: 'Unable to load forecast data.'
    }
};

// Ensure API key is set
if (CONFIG.API_KEY === 'YOUR_WEATHERAPI_KEY_HERE') {
    console.warn('⚠️ WeatherAPI key not configured. Get one free at: https://www.weatherapi.com/');
}
