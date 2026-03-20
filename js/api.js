/**
 * WeatherAPI Integration for Weather App
 */

const API = {
    /**
     * Fetch current weather for given coordinates
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     * @returns {Promise<object|null>} Weather data or null on error
     */
    async fetchCurrentWeather(lat, lon) {
        try {
            // Check cache first
            const cacheKey = `current_${lat}_${lon}`;
            const cached = STORAGE.getCachedWeatherData(cacheKey);
            if (cached) {
                return cached;
            }

            const url = `${CONFIG.API_BASE_URL}/current.json?key=${CONFIG.API_KEY}&q=${lat},${lon}&aqi=yes`;
            
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();
            
            // Transform and cache the data
            const weatherData = {
                location: {
                    name: data.location.name,
                    region: data.location.region,
                    country: data.location.country,
                    lat: data.location.lat,
                    lon: data.location.lon,
                    tz_id: data.location.tz_id
                },
                current: {
                    temp_c: data.current.temp_c,
                    temp_f: data.current.temp_f,
                    condition: data.current.condition.text,
                    condition_code: data.current.condition.code,
                    condition_icon: data.current.condition.icon,
                    humidity: data.current.humidity,
                    pressure_mb: data.current.pressure_mb,
                    wind_kph: data.current.wind_kph,
                    wind_mph: data.current.wind_mph,
                    wind_degree: data.current.wind_degree,
                    wind_dir: data.current.wind_dir,
                    uv: data.current.uv || 0,
                    visibility_km: data.current.vis_km,
                    visibility_miles: data.current.vis_miles,
                    feelslike_c: data.current.feelslike_c,
                    feelslike_f: data.current.feelslike_f,
                    last_updated: data.current.last_updated,
                    is_day: data.current.is_day
                },
                last_updated: Date.now()
            };

            STORAGE.cacheWeatherData(cacheKey, weatherData);
            return weatherData;
        } catch (error) {
            console.error('Error fetching current weather:', error);
            return null;
        }
    },

    /**
     * Fetch weather by city name
     * @param {string} city - City name
     * @returns {Promise<object|null>} Weather data or null on error
     */
    async fetchCurrentWeatherByCity(city) {
        try {
            const url = `${CONFIG.API_BASE_URL}/current.json?key=${CONFIG.API_KEY}&q=${city}&aqi=yes`;
            
            const response = await fetch(url);
            if (!response.ok) {
                if (response.status === 400) {
                    throw new Error(CONFIG.ERRORS.INVALID_LOCATION);
                }
                throw new Error(CONFIG.ERRORS.API_ERROR);
            }

            const data = await response.json();
            
            const weatherData = {
                location: {
                    name: data.location.name,
                    region: data.location.region,
                    country: data.location.country,
                    lat: data.location.lat,
                    lon: data.location.lon,
                    tz_id: data.location.tz_id
                },
                current: {
                    temp_c: data.current.temp_c,
                    temp_f: data.current.temp_f,
                    condition: data.current.condition.text,
                    condition_code: data.current.condition.code,
                    condition_icon: data.current.condition.icon,
                    humidity: data.current.humidity,
                    pressure_mb: data.current.pressure_mb,
                    wind_kph: data.current.wind_kph,
                    wind_mph: data.current.wind_mph,
                    wind_degree: data.current.wind_degree,
                    wind_dir: data.current.wind_dir,
                    uv: data.current.uv || 0,
                    visibility_km: data.current.vis_km,
                    visibility_miles: data.current.vis_miles,
                    feelslike_c: data.current.feelslike_c,
                    feelslike_f: data.current.feelslike_f,
                    last_updated: data.current.last_updated,
                    is_day: data.current.is_day
                },
                last_updated: Date.now()
            };

            return weatherData;
        } catch (error) {
            console.error('Error fetching weather by city:', error);
            throw error;
        }
    },

    /**
     * Fetch forecast for given coordinates
     * @param {number} lat - Latitude
     * @param {number} lon - Longitude
     * @param {number} days - Number of days to forecast (1-10)
     * @returns {Promise<object|null>} Forecast data or null on error
     */
    async fetchForecast(lat, lon, days = 7) {
        try {
            // Check cache first
            const cacheKey = `forecast_${lat}_${lon}_${days}`;
            const cached = STORAGE.getCachedWeatherData(cacheKey);
            if (cached) {
                return cached;
            }

            const url = `${CONFIG.API_BASE_URL}/forecast.json?key=${CONFIG.API_KEY}&q=${lat},${lon}&days=${days}&aqi=yes&alerts=no`;
            
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(CONFIG.ERRORS.NO_FORECAST);
            }

            const data = await response.json();
            
            // Transform forecast data
            const forecastData = {
                location: {
                    name: data.location.name,
                    region: data.location.region,
                    country: data.location.country
                },
                forecast: {
                    forecastday: data.forecast.forecastday.map(day => ({
                        date: day.date,
                        maxtemp_c: day.day.maxtemp_c,
                        maxtemp_f: day.day.maxtemp_f,
                        mintemp_c: day.day.mintemp_c,
                        mintemp_f: day.day.mintemp_f,
                        avgtemp_c: day.day.avgtemp_c,
                        avgtemp_f: day.day.avgtemp_f,
                        avghumidity: day.day.avghumidity,
                        condition: day.day.condition.text,
                        condition_code: day.day.condition.code,
                        condition_icon: day.day.condition.icon,
                        daily_chance_of_rain: day.day.daily_chance_of_rain,
                        daily_chance_of_snow: day.day.daily_chance_of_snow,
                        sunrise: day.astro.sunrise,
                        sunset: day.astro.sunset,
                        hourly: day.hour.map(hour => ({
                            time: hour.time,
                            temp_c: hour.temp_c,
                            temp_f: hour.temp_f,
                            feelslike_c: hour.feelslike_c,
                            feelslike_f: hour.feelslike_f,
                            humidity: hour.humidity,
                            condition: hour.condition.text,
                            condition_code: hour.condition.code,
                            condition_icon: hour.condition.icon,
                            wind_kph: hour.wind_kph,
                            wind_mph: hour.wind_mph,
                            wind_degree: hour.wind_degree,
                            wind_dir: hour.wind_dir,
                            chance_of_rain: hour.chance_of_rain,
                            chance_of_snow: hour.chance_of_snow,
                            vis_km: hour.vis_km,
                            vis_miles: hour.vis_miles,
                            uv: hour.uv || 0
                        }))
                    }))
                },
                last_updated: Date.now()
            };

            STORAGE.cacheWeatherData(cacheKey, forecastData);
            return forecastData;
        } catch (error) {
            console.error('Error fetching forecast:', error);
            return null;
        }
    },

    /**
     * Fetch forecast by city name
     * @param {string} city - City name
     * @param {number} days - Number of days to forecast
     * @returns {Promise<object|null>} Forecast data or null on error
     */
    async fetchForecastByCity(city, days = 7) {
        try {
            const url = `${CONFIG.API_BASE_URL}/forecast.json?key=${CONFIG.API_KEY}&q=${city}&days=${days}&aqi=yes&alerts=no`;
            
            const response = await fetch(url);
            if (!response.ok) {
                if (response.status === 400) {
                    throw new Error(CONFIG.ERRORS.INVALID_LOCATION);
                }
                throw new Error(CONFIG.ERRORS.NO_FORECAST);
            }

            const data = await response.json();
            
            return {
                location: {
                    name: data.location.name,
                    region: data.location.region,
                    country: data.location.country,
                    lat: data.location.lat,
                    lon: data.location.lon
                },
                forecast: {
                    forecastday: data.forecast.forecastday.map(day => ({
                        date: day.date,
                        maxtemp_c: day.day.maxtemp_c,
                        maxtemp_f: day.day.maxtemp_f,
                        mintemp_c: day.day.mintemp_c,
                        mintemp_f: day.day.mintemp_f,
                        avgtemp_c: day.day.avgtemp_c,
                        avgtemp_f: day.day.avgtemp_f,
                        avghumidity: day.day.avghumidity,
                        condition: day.day.condition.text,
                        condition_code: day.day.condition.code,
                        condition_icon: day.day.condition.icon,
                        daily_chance_of_rain: day.day.daily_chance_of_rain,
                        daily_chance_of_snow: day.day.daily_chance_of_snow,
                        sunrise: day.astro.sunrise,
                        sunset: day.astro.sunset,
                        hourly: day.hour.map(hour => ({
                            time: hour.time,
                            temp_c: hour.temp_c,
                            temp_f: hour.temp_f,
                            feelslike_c: hour.feelslike_c,
                            feelslike_f: hour.feelslike_f,
                            humidity: hour.humidity,
                            condition: hour.condition.text,
                            condition_code: hour.condition.code,
                            condition_icon: hour.condition.icon,
                            wind_kph: hour.wind_kph,
                            wind_mph: hour.wind_mph,
                            wind_degree: hour.wind_degree,
                            wind_dir: hour.wind_dir,
                            chance_of_rain: hour.chance_of_rain,
                            chance_of_snow: hour.chance_of_snow,
                            vis_km: hour.vis_km,
                            vis_miles: hour.vis_miles,
                            uv: hour.uv || 0
                        }))
                    }))
                }
            };
        } catch (error) {
            console.error('Error fetching forecast by city:', error);
            throw error;
        }
    }
};
