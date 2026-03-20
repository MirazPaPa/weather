/**
 * LocalStorage Management for Weather App
 */

const STORAGE = {
    /**
     * Get all saved locations
     * @returns {Array} Array of location objects
     */
    getSavedLocations() {
        try {
            const stored = localStorage.getItem(CONFIG.STORAGE_KEYS.LOCATIONS);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error reading saved locations:', error);
            return [];
        }
    },

    /**
     * Add a new location
     * @param {string} city - City name
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     * @param {string} country - Country name (optional)
     * @returns {object} New location object
     */
    addLocation(city, lat, lon, country = '') {
        try {
            const locations = this.getSavedLocations();
            
            // Check if location already exists
            const exists = locations.some(loc => 
                loc.lat === lat && loc.lon === lon
            );
            
            if (exists) {
                console.log('Location already saved');
                return null;
            }
            
            const newLocation = {
                id: generateId(),
                city,
                country,
                lat,
                lon,
                addedAt: new Date().toISOString()
            };
            
            locations.push(newLocation);
            localStorage.setItem(CONFIG.STORAGE_KEYS.LOCATIONS, JSON.stringify(locations));
            
            return newLocation;
        } catch (error) {
            console.error('Error adding location:', error);
            return null;
        }
    },

    /**
     * Remove a location by ID
     * @param {string} id - Location ID
     * @returns {boolean} True if removed successfully
     */
    removeLocation(id) {
        try {
            let locations = this.getSavedLocations();
            const initialLength = locations.length;
            locations = locations.filter(loc => loc.id !== id);
            
            if (locations.length < initialLength) {
                localStorage.setItem(CONFIG.STORAGE_KEYS.LOCATIONS, JSON.stringify(locations));
                
                // Remove from default if it was set
                if (this.getDefaultLocationId() === id) {
                    this.setDefaultLocation(null);
                }
                
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error removing location:', error);
            return false;
        }
    },

    /**
     * Get location by ID
     * @param {string} id - Location ID
     * @returns {object} Location object or null
     */
    getLocationById(id) {
        const locations = this.getSavedLocations();
        return locations.find(loc => loc.id === id) || null;
    },

    /**
     * Set default location
     * @param {string|null} id - Location ID or null to reset
     * @returns {boolean} True if set successfully
     */
    setDefaultLocation(id) {
        try {
            if (id === null) {
                localStorage.removeItem(CONFIG.STORAGE_KEYS.DEFAULT_LOCATION_ID);
            } else {
                const locations = this.getSavedLocations();
                const exists = locations.some(loc => loc.id === id);
                
                if (exists) {
                    localStorage.setItem(CONFIG.STORAGE_KEYS.DEFAULT_LOCATION_ID, id);
                    return true;
                }
            }
            return false;
        } catch (error) {
            console.error('Error setting default location:', error);
            return false;
        }
    },

    /**
     * Get default location ID
     * @returns {string|null} Location ID or null
     */
    getDefaultLocationId() {
        try {
            return localStorage.getItem(CONFIG.STORAGE_KEYS.DEFAULT_LOCATION_ID) || null;
        } catch (error) {
            console.error('Error getting default location ID:', error);
            return null;
        }
    },

    /**
     * Get default location object
     * @returns {object} Location object or CONFIG.DEFAULT_LOCATION
     */
    getDefaultLocation() {
        try {
            const defaultId = this.getDefaultLocationId();
            if (defaultId) {
                const location = this.getLocationById(defaultId);
                if (location) {
                    return { lat: location.lat, lon: location.lon, city: location.city };
                }
            }
            return CONFIG.DEFAULT_LOCATION;
        } catch (error) {
            console.error('Error getting default location:', error);
            return CONFIG.DEFAULT_LOCATION;
        }
    },

    /**
     * Set dark mode preference
     * @param {boolean} isDark - True for dark mode
     */
    setDarkMode(isDark) {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEYS.DARK_MODE, isDark ? 'true' : 'false');
            
            // Apply theme
            if (isDark) {
                document.body.classList.add('dark-mode');
            } else {
                document.body.classList.remove('dark-mode');
            }
        } catch (error) {
            console.error('Error setting dark mode:', error);
        }
    },

    /**
     * Get dark mode preference
     * @returns {boolean} True if dark mode enabled
     */
    isDarkMode() {
        try {
            const stored = localStorage.getItem(CONFIG.STORAGE_KEYS.DARK_MODE);
            if (stored !== null) {
                return stored === 'true';
            }
            
            // Check system preference
            return window.matchMedia('(prefers-color-scheme: dark)').matches;
        } catch (error) {
            console.error('Error getting dark mode preference:', error);
            return false;
        }
    },

    /**
     * Cache weather data
     * @param {string} key - Cache key
     * @param {object} data - Data to cache
     */
    cacheWeatherData(key, data) {
        try {
            const cacheData = {
                data,
                timestamp: Date.now()
            };
            localStorage.setItem(`${CONFIG.STORAGE_KEYS.LAST_WEATHER_CACHE}_${key}`, JSON.stringify(cacheData));
        } catch (error) {
            console.error('Error caching weather data:', error);
        }
    },

    /**
     * Get cached weather data
     * @param {string} key - Cache key
     * @returns {object|null} Cached data or null if expired
     */
    getCachedWeatherData(key) {
        try {
            const stored = localStorage.getItem(`${CONFIG.STORAGE_KEYS.LAST_WEATHER_CACHE}_${key}`);
            if (!stored) return null;
            
            const { data, timestamp } = JSON.parse(stored);
            const age = Date.now() - timestamp;
            
            if (age > CONFIG.CACHE_DURATION) {
                localStorage.removeItem(`${CONFIG.STORAGE_KEYS.LAST_WEATHER_CACHE}_${key}`);
                return null;
            }
            
            return data;
        } catch (error) {
            console.error('Error getting cached weather data:', error);
            return null;
        }
    },

    /**
     * Clear all cache
     */
    clearCache() {
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.includes(CONFIG.STORAGE_KEYS.LAST_WEATHER_CACHE)) {
                    localStorage.removeItem(key);
                }
            });
        } catch (error) {
            console.error('Error clearing cache:', error);
        }
    },

    /**
     * Clear all storage (dangerous!)
     */
    clearAll() {
        try {
            localStorage.clear();
        } catch (error) {
            console.error('Error clearing all storage:', error);
        }
    }
};
