/**
 * Geolocation Handler for Weather App
 */

const GEOLOCATION = {
    /**
     * Request user's current position
     * @returns {Promise<object>} Object with lat, lon, and city properties
     */
    async getCurrentPosition() {
        return new Promise((resolve, reject) => {
            // Check if geolocation is supported
            if (!navigator.geolocation) {
                console.warn(CONFIG.ERRORS.GEOLOCATION_UNAVAILABLE);
                resolve(STORAGE.getDefaultLocation());
                return;
            }

            // Request position with options
            const options = {
                timeout: 10000,
                maximumAge: 0,
                enableHighAccuracy: true
            };

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    resolve({
                        lat: latitude,
                        lon: longitude,
                        city: null // Will be reverse geocoded if needed
                    });
                },
                (error) => {
                    console.warn('Geolocation error:', error.message);
                    
                    // Determine error type and show appropriate message
                    let message = CONFIG.ERRORS.GEOLOCATION_UNAVAILABLE;
                    
                    if (error.code === error.PERMISSION_DENIED) {
                        message = CONFIG.ERRORS.GEOLOCATION_DENIED;
                    } else if (error.code === error.POSITION_UNAVAILABLE) {
                        message = CONFIG.ERRORS.GEOLOCATION_UNAVAILABLE;
                    } else if (error.code === error.TIMEOUT) {
                        message = 'Geolocation request timed out.';
                    }
                    
                    console.warn(message);
                    resolve(STORAGE.getDefaultLocation());
                },
                options
            );
        });
    },

    /**
     * Check if geolocation is supported
     * @returns {boolean} True if geolocation is available
     */
    isSupported() {
        return !!navigator.geolocation;
    },

    /**
     * Watch user's position (continuous tracking)
     * @param {Function} callback - Callback with position updates
     * @returns {number} Watch ID for clearing the watch
     */
    watchPosition(callback) {
        if (!navigator.geolocation) {
            console.warn(CONFIG.ERRORS.GEOLOCATION_UNAVAILABLE);
            return null;
        }

        const options = {
            timeout: 10000,
            maximumAge: 0,
            enableHighAccuracy: true
        };

        try {
            return navigator.geolocation.watchPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    callback({
                        lat: latitude,
                        lon: longitude,
                        accuracy: position.coords.accuracy
                    });
                },
                (error) => {
                    console.error('Watch position error:', error.message);
                    callback(null);
                },
                options
            );
        } catch (error) {
            console.error('Error setting up position watch:', error);
            return null;
        }
    },

    /**
     * Clear position watch
     * @param {number} watchId - Watch ID from watchPosition
     */
    clearWatch(watchId) {
        if (watchId !== null && navigator.geolocation) {
            navigator.geolocation.clearWatch(watchId);
        }
    }
};
