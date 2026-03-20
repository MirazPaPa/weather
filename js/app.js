/**
 * Main Application Entry Point for Weather App
 */

let currentLocationId = null;
let searchDebounceTimer = null;

/**
 * Initialize the weather app
 */
async function initializeApp() {
    console.log('🌤️ Initializing Weather App...');

    // Apply saved theme
    const isDark = STORAGE.isDarkMode();
    STORAGE.setDarkMode(isDark);
    DOM.updateThemeToggle();

    // Populate saved locations dropdown
    DOM.renderLocationDropdown();

    // Try to get user's location automatically
    DOM.showLoading();
    
    try {
        const position = await GEOLOCATION.getCurrentPosition();
        
        if (position) {
            // Fetch and display weather for the position
            const weather = await API.fetchCurrentWeather(position.lat, position.lon);
            const forecast = await API.fetchForecast(position.lat, position.lon, CONFIG.FORECAST_DAYS);
            
            if (weather) {
                DOM.renderCurrentWeather(weather);
            }
            
            if (forecast) {
                DOM.renderForecast(forecast);
            }
        }
    } catch (error) {
        console.error('Error initializing with geolocation:', error);
        // Fallback to default location
        await loadWeatherForDefaultLocation();
    }

    // Setup event listeners
    setupEventListeners();

    // Show geolocation button if supported
    if (GEOLOCATION.isSupported()) {
        DOM.setGeolocationButtonVisible(true);
    }

    console.log('✅ Weather App initialized');
}

/**
 * Load weather for default location
 */
async function loadWeatherForDefaultLocation() {
    try {
        const defaultLocation = STORAGE.getDefaultLocation();
        
        const weather = await API.fetchCurrentWeather(defaultLocation.lat, defaultLocation.lon);
        const forecast = await API.fetchForecast(defaultLocation.lat, defaultLocation.lon, CONFIG.FORECAST_DAYS);
        
        if (weather) {
            DOM.renderCurrentWeather(weather);
        }
        
        if (forecast) {
            DOM.renderForecast(forecast);
        }
        
        if (!weather && !forecast) {
            DOM.showError(CONFIG.ERRORS.API_ERROR);
        }
    } catch (error) {
        console.error('Error loading default location weather:', error);
        DOM.showError(CONFIG.ERRORS.API_ERROR);
    }
}

/**
 * Handle location search
 */
async function handleSearch(city) {
    if (!city.trim()) {
        DOM.showError('Please enter a city name');
        return;
    }

    DOM.showLoading();

    try {
        const weather = await API.fetchCurrentWeatherByCity(city);
        const forecast = await API.fetchForecastByCity(city, CONFIG.FORECAST_DAYS);

        if (weather) {
            DOM.renderCurrentWeather(weather);
            
            // Ask user if they want to save this location
            const locationExists = STORAGE.getSavedLocations().some(
                loc => loc.lat === weather.location.lat && loc.lon === weather.location.lon
            );
            
            if (!locationExists) {
                const shouldSave = confirm(
                    `Save ${weather.location.name}, ${weather.location.country} to your locations?`
                );
                
                if (shouldSave) {
                    const newLocation = STORAGE.addLocation(
                        weather.location.name,
                        weather.location.lat,
                        weather.location.lon,
                        weather.location.country
                    );
                    
                    if (newLocation) {
                        DOM.renderLocationDropdown();
                        console.log('✅ Location saved');
                    }
                }
            }
        }

        if (forecast) {
            DOM.renderForecast(forecast);
        }

        // Clear search input
        DOM.searchInput.value = '';
    } catch (error) {
        console.error('Error handling search:', error);
        DOM.showError(error.message || CONFIG.ERRORS.API_ERROR);
    }
}

/**
 * Handle geolocation button click
 */
async function handleGeolocation() {
    DOM.showLoading();
    DOM.geoBtn.disabled = true;
    DOM.geoBtn.textContent = '📍 Loading...';

    try {
        const position = await GEOLOCATION.getCurrentPosition();
        
        if (position) {
            const weather = await API.fetchCurrentWeather(position.lat, position.lon);
            const forecast = await API.fetchForecast(position.lat, position.lon, CONFIG.FORECAST_DAYS);
            
            if (weather) {
                DOM.renderCurrentWeather(weather);
            }
            
            if (forecast) {
                DOM.renderForecast(forecast);
            }
            
            if (!weather && !forecast) {
                DOM.showError(CONFIG.ERRORS.API_ERROR);
            }
        }
    } catch (error) {
        console.error('Error getting location:', error);
        DOM.showError(CONFIG.ERRORS.GEOLOCATION_UNAVAILABLE);
    } finally {
        DOM.geoBtn.disabled = false;
        DOM.geoBtn.textContent = '📍';
    }
}

/**
 * Handle location dropdown change
 */
async function handleLocationChange(locationId) {
    if (!locationId) return;

    const location = STORAGE.getLocationById(locationId);
    if (!location) return;

    currentLocationId = locationId;
    STORAGE.setDefaultLocation(locationId);

    DOM.showLoading();

    try {
        const weather = await API.fetchCurrentWeather(location.lat, location.lon);
        const forecast = await API.fetchForecast(location.lat, location.lon, CONFIG.FORECAST_DAYS);

        if (weather) {
            DOM.renderCurrentWeather(weather);
        }

        if (forecast) {
            DOM.renderForecast(forecast);
        }

        if (!weather && !forecast) {
            DOM.showError(CONFIG.ERRORS.API_ERROR);
        }
    } catch (error) {
        console.error('Error loading location:', error);
        DOM.showError(CONFIG.ERRORS.API_ERROR);
    }
}

/**
 * Handle theme toggle
 */
function handleThemeToggle() {
    const isDark = STORAGE.isDarkMode();
    STORAGE.setDarkMode(!isDark);
    DOM.updateThemeToggle();
}

/**
 * Handle forecast tab switching
 */
function handleTabSwitch(event) {
    const tabName = event.target.dataset.tab;
    DOM.switchTab(tabName);
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Search functionality
    DOM.searchBtn.addEventListener('click', () => {
        handleSearch(DOM.searchInput.value);
    });

    DOM.searchInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            handleSearch(DOM.searchInput.value);
        }
    });

    // Geolocation button
    DOM.geoBtn.addEventListener('click', handleGeolocation);

    // Location dropdown
    DOM.locationDropdown.addEventListener('change', (event) => {
        handleLocationChange(event.target.value);
    });

    // Theme toggle
    DOM.themeToggle.addEventListener('click', handleThemeToggle);

    // Forecast tabs
    DOM.forecastTabs.forEach(tab => {
        tab.addEventListener('click', handleTabSwitch);
    });

    console.log('✅ Event listeners setup complete');
}

/**
 * Initialize app when DOM is ready
 */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
