/**
 * DOM Management for Weather App
 */

// Cache DOM selectors
const DOM = {
    // Elements
    container: document.querySelector('.container'),
    header: document.querySelector('.header'),
    mainContent: document.querySelector('.main-content'),
    currentWeather: document.getElementById('currentWeather'),
    errorMessage: document.getElementById('errorMessage'),
    loadingSpinner: document.getElementById('loadingSpinner'),
    
    // Search elements
    searchInput: document.getElementById('searchInput'),
    searchBtn: document.getElementById('searchBtn'),
    geoBtn: document.getElementById('geoBtn'),
    locationDropdown: document.getElementById('locationDropdown'),
    
    // Theme
    themeToggle: document.getElementById('themeToggle'),
    
    // Forecast elements
    forecastTabs: document.querySelectorAll('.tab-btn'),
    hourlyTab: document.getElementById('hourlyTab'),
    dailyTab: document.getElementById('dailyTab'),
    hourlyForecast: document.getElementById('hourlyForecast'),
    dailyForecast: document.getElementById('dailyForecast'),
    
    // Cache for weather data
    currentWeatherData: null,
    forecastData: null,

    /**
     * Render current weather section
     * @param {object} weatherData - Current weather data from API
     */
    renderCurrentWeather(weatherData) {
        if (!weatherData || !weatherData.current) {
            this.showError('Unable to load weather data');
            return;
        }

        this.currentWeatherData = weatherData;
        const current = weatherData.current;
        const location = weatherData.location;
        const tempUnit = CONFIG.TEMP_UNIT;

        const temp = tempUnit === 'C' ? current.temp_c : current.temp_f;
        const feelsLike = tempUnit === 'C' ? current.feelslike_c : current.feelslike_f;
        const windSpeed = CONFIG.WIND_UNIT === 'kmh' ? current.wind_kph : current.wind_mph;

        const html = `
            <div class="weather-main">
                <div class="weather-location">${location.name}, ${location.region}</div>
                <div class="weather-temp">${formatTemp(temp, tempUnit)}</div>
                <div class="weather-condition">${current.condition}</div>
                <div class="weather-details">
                    <div class="detail-item">
                        <span class="detail-label">Feels Like</span>
                        <span class="detail-value">${formatTemp(feelsLike, tempUnit)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Humidity</span>
                        <span class="detail-value">${formatHumidity(current.humidity)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Wind</span>
                        <span class="detail-value">${formatWind(windSpeed, CONFIG.WIND_UNIT)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Pressure</span>
                        <span class="detail-value">${formatPressure(current.pressure_mb)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Visibility</span>
                        <span class="detail-value">${formatVisibility(current.visibility_km)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">UV Index</span>
                        <span class="detail-value">${formatUVI(current.uv).value}</span>
                    </div>
                </div>
            </div>
            <div class="weather-icon-container">
                <div class="weather-icon">${getWeatherIcon(current.condition)}</div>
                <div class="feels-like">Feels like ${formatTemp(feelsLike, tempUnit)}</div>
            </div>
        `;

        this.currentWeather.innerHTML = html;
        this.hideError();
    },

    /**
     * Render forecast tabs and data
     * @param {object} forecastData - Forecast data from API
     */
    renderForecast(forecastData) {
        if (!forecastData || !forecastData.forecast) {
            console.error('Invalid forecast data');
            return;
        }

        this.forecastData = forecastData;
        const forecastday = forecastData.forecast.forecastday;

        // Render hourly forecast for first day
        if (forecastday.length > 0 && forecastday[0].hourly) {
            this.renderHourlyForecast(forecastday[0].hourly);
        }

        // Render 7-day forecast
        this.renderDailyForecast(forecastday);
    },

    /**
     * Render hourly forecast
     * @param {Array} hourlyData - Array of hourly weather data
     */
    renderHourlyForecast(hourlyData) {
        const tempUnit = CONFIG.TEMP_UNIT;
        
        let html = '';
        hourlyData.forEach(hour => {
            const temp = tempUnit === 'C' ? hour.temp_c : hour.temp_f;
            const time = formatTime(hour.time);
            
            html += `
                <div class="forecast-item">
                    <div class="forecast-time">${time}</div>
                    <div class="forecast-icon">${getWeatherIcon(hour.condition)}</div>
                    <div class="forecast-temp">${formatTemp(temp, tempUnit)}</div>
                    <div class="forecast-condition">${hour.condition}</div>
                    <div class="forecast-chance">💧 ${hour.chance_of_rain}%</div>
                </div>
            `;
        });

        this.hourlyForecast.innerHTML = html;
    },

    /**
     * Render daily (7-day) forecast
     * @param {Array} dailyData - Array of daily weather data
     */
    renderDailyForecast(dailyData) {
        const tempUnit = CONFIG.TEMP_UNIT;
        
        let html = '';
        dailyData.forEach(day => {
            const maxTemp = tempUnit === 'C' ? day.maxtemp_c : day.maxtemp_f;
            const minTemp = tempUnit === 'C' ? day.mintemp_c : day.mintemp_f;
            const date = new Date(day.date);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const dayDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            
            html += `
                <div class="forecast-item">
                    <div class="forecast-time">${dayName}<br>${dayDate}</div>
                    <div class="forecast-icon">${getWeatherIcon(day.condition)}</div>
                    <div class="forecast-temp">${formatTemp(maxTemp, tempUnit)}</div>
                    <div class="forecast-condition">${minTemp > -100 ? `Low: ${formatTemp(minTemp, tempUnit)}` : ''}</div>
                    <div class="forecast-chance">💧 ${day.daily_chance_of_rain}%</div>
                </div>
            `;
        });

        this.dailyForecast.innerHTML = html;
    },

    /**
     * Populate location dropdown with saved locations
     */
    renderLocationDropdown() {
        const locations = STORAGE.getSavedLocations();
        const defaultId = STORAGE.getDefaultLocationId();

        // Clear existing options (keep "Select a location...")
        this.locationDropdown.innerHTML = '<option value="">Select a location...</option>';

        // Add saved locations
        locations.forEach(location => {
            const option = document.createElement('option');
            option.value = location.id;
            option.textContent = `${location.city}, ${location.country}`;
            if (location.id === defaultId) {
                option.selected = true;
            }
            this.locationDropdown.appendChild(option);
        });

        // Add separator and remove button area if there are locations
        if (locations.length > 0) {
            const removeOption = document.createElement('option');
            removeOption.textContent = '---';
            removeOption.disabled = true;
            this.locationDropdown.appendChild(removeOption);
        }
    },

    /**
     * Show loading spinner
     */
    showLoading() {
        this.currentWeather.innerHTML = '<div class="loading-spinner">Loading weather data...</div>';
    },

    /**
     * Show error message
     * @param {string} message - Error message to display
     */
    showError(message = CONFIG.ERRORS.API_ERROR) {
        this.errorMessage.textContent = message;
        this.errorMessage.classList.add('show');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.hideError();
        }, 5000);
    },

    /**
     * Hide error message
     */
    hideError() {
        this.errorMessage.classList.remove('show');
    },

    /**
     * Switch forecast tab
     * @param {string} tabName - Tab name ('hourly' or 'daily')
     */
    switchTab(tabName) {
        // Update button states
        this.forecastTabs.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            }
        });

        // Update tab content visibility
        this.hourlyTab.classList.remove('active');
        this.dailyTab.classList.remove('active');

        if (tabName === 'hourly') {
            this.hourlyTab.classList.add('active');
        } else {
            this.dailyTab.classList.add('active');
        }
    },

    /**
     * Update theme toggle appearance
     */
    updateThemeToggle() {
        const isDark = STORAGE.isDarkMode();
        this.themeToggle.textContent = isDark ? '☀️' : '🌙';
    },

    /**
     * Show/hide geolocation button
     * @param {boolean} show - True to show, false to hide
     */
    setGeolocationButtonVisible(show = true) {
        this.geoBtn.style.display = show ? 'block' : 'none';
    }
};
