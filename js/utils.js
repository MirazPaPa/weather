/**
 * Utility Functions for Weather App
 */

/**
 * Convert Kelvin to Celsius
 * @param {number} kelvin - Temperature in Kelvin
 * @returns {number} Temperature in Celsius rounded to 1 decimal
 */
function kelvinToCelsius(kelvin) {
    return Math.round((kelvin - 273.15) * 10) / 10;
}

/**
 * Convert Celsius to Fahrenheit
 * @param {number} celsius - Temperature in Celsius
 * @returns {number} Temperature in Fahrenheit rounded to 1 decimal
 */
function celsiusToFahrenheit(celsius) {
    return Math.round((celsius * 9/5 + 32) * 10) / 10;
}

/**
 * Format date/time string
 * @param {string} dateString - ISO date string or timestamp
 * @param {string} format - Format type: 'date', 'time', 'datetime', 'day'
 * @returns {string} Formatted date/time string
 */
function formatDate(dateString, format = 'datetime') {
    const date = new Date(dateString);
    
    const options = {
        date: { month: 'short', day: 'numeric' },
        time: { hour: '2-digit', minute: '2-digit', hour12: false },
        datetime: { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false },
        day: { weekday: 'short' }
    };
    
    return date.toLocaleDateString('en-US', options[format] || options.datetime);
}

/**
 * Format time only (HH:MM)
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted time (e.g., "14:30")
 */
function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

/**
 * Format day of week
 * @param {string} dateString - ISO date string
 * @returns {string} Day name (e.g., "Monday")
 */
function formatDayOfWeek(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: 'long' });
}

/**
 * Get weather emoji icon based on condition
 * @param {string} condition - Weather condition text from API
 * @returns {string} Emoji icon
 */
function getWeatherIcon(condition) {
    if (!condition) return '🌡️';
    
    const conditionLower = condition.toLowerCase();
    
    // Check for exact matches in CONFIG
    if (CONFIG.WEATHER_ICONS[conditionLower]) {
        return CONFIG.WEATHER_ICONS[conditionLower];
    }
    
    // Check for partial matches
    for (const [key, icon] of Object.entries(CONFIG.WEATHER_ICONS)) {
        if (conditionLower.includes(key) || key.includes(conditionLower)) {
            return icon;
        }
    }
    
    // Default icon
    return '🌡️';
}

/**
 * Debounce function to limit function calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait = CONFIG.DEBOUNCE_DELAY) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Generate unique ID
 * @returns {string} Unique ID
 */
function generateId() {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Format temperature with unit
 * @param {number} temp - Temperature value
 * @param {string} unit - Unit ('C' or 'F')
 * @returns {string} Formatted temperature (e.g., "20°C")
 */
function formatTemp(temp, unit = CONFIG.TEMP_UNIT) {
    return `${Math.round(temp)}°${unit}`;
}

/**
 * Format wind speed
 * @param {number} speed - Wind speed value
 * @param {string} unit - Unit ('kmh' or 'mph')
 * @returns {string} Formatted wind speed
 */
function formatWind(speed, unit = CONFIG.WIND_UNIT) {
    const label = unit === 'kmh' ? 'km/h' : 'mph';
    return `${Math.round(speed)} ${label}`;
}

/**
 * Calculate wind direction from degrees
 * @param {number} degrees - Wind direction in degrees (0-360)
 * @returns {string} Cardinal direction (N, NE, E, SE, S, SW, W, NW)
 */
function getWindDirection(degrees) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
                       'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(((degrees % 360) / 22.5) % 16);
    return directions[index];
}

/**
 * Format humidity
 * @param {number} humidity - Humidity percentage
 * @returns {string} Formatted humidity
 */
function formatHumidity(humidity) {
    return `${Math.round(humidity)}%`;
}

/**
 * Format pressure
 * @param {number} pressure - Pressure in mb
 * @returns {string} Formatted pressure
 */
function formatPressure(pressure) {
    return `${Math.round(pressure)} mb`;
}

/**
 * Format visibility
 * @param {number} visibility - Visibility in km
 * @returns {string} Formatted visibility
 */
function formatVisibility(visibility) {
    if (visibility >= 10) return '10+ km';
    return `${Math.round(visibility * 10) / 10} km`;
}

/**
 * Format UV index with risk level
 * @param {number} uvi - UV index value
 * @returns {object} Object with formatted string and risk level
 */
function formatUVI(uvi) {
    let riskLevel = 'Low';
    if (uvi >= 3 && uvi < 6) riskLevel = 'Moderate';
    else if (uvi >= 6 && uvi < 8) riskLevel = 'High';
    else if (uvi >= 8 && uvi < 11) riskLevel = 'Very High';
    else if (uvi >= 11) riskLevel = 'Extreme';
    
    return { value: Math.round(uvi * 10) / 10, risk: riskLevel };
}

/**
 * Check if it's currently daytime at a location
 * @param {string} sunrise - Sunrise time
 * @param {string} sunset - Sunset time
 * @returns {boolean} True if daytime
 */
function isDaytime(sunrise, sunset) {
    const now = new Date();
    const sunriseTime = new Date(sunrise).getTime();
    const sunsetTime = new Date(sunset).getTime();
    return now.getTime() > sunriseTime && now.getTime() < sunsetTime;
}

/**
 * Clamp value between min and max
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

/**
 * Check if value is valid and exists
 * @param {*} value - Value to check
 * @returns {boolean} True if value is valid
 */
function isValid(value) {
    return value !== null && value !== undefined && value !== '';
}
