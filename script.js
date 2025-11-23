// Weather App Class
class WeatherApp {
    constructor() {
        this.API_KEY = '8687cd3422431d184ad1e72123214dd7'; 
        this.BASE_URL = 'https://api.openweathermap.org/data/2.5';
        
        this.init();
    }

    init() {
        try {
            this.getElements();
            this.bindEvents();
            this.createDemoButton();
            this.updateTime();
            this.startClock();
            console.log('WeatherApp initialized successfully');
        } catch (error) {
            console.error('Initialization error:', error);
        }
    }

    getElements() {
        this.cityInput = document.getElementById('cityInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.errorMessage = document.getElementById('errorMessage');
        this.weatherDisplay = document.getElementById('weatherDisplay');
        this.cityName = document.getElementById('cityName');
        this.currentTemp = document.getElementById('currentTemp');
        this.weatherDesc = document.getElementById('weatherDesc');
        this.feelsLike = document.getElementById('feelsLike');
        this.humidity = document.getElementById('humidity');
        this.windSpeed = document.getElementById('windSpeed');
        this.pressure = document.getElementById('pressure');
        this.currentTime = document.getElementById('currentTime');
        this.forecastGrid = document.getElementById('forecastGrid');

        // Debug log to check element availability
        console.log({
            cityInput: this.cityInput,
            searchBtn: this.searchBtn,
            weatherDisplay: this.weatherDisplay,
            forecastGrid: this.forecastGrid
        });
    }

    bindEvents() {
        if (this.searchBtn && this.cityInput) {
            this.searchBtn.addEventListener('click', () => {
                console.log('Search button clicked, city:', this.cityInput.value);
                this.search();
            });

            this.cityInput.addEventListener('keypress', (e) => {
                console.log('Key pressed:', e.key);
                if (e.key === 'Enter') this.search();
            });

            this.cityInput.addEventListener('focus', () => {
                this.hideError();
                console.log('Input focused');
            });
        } else {
            console.error('Search button or input not found:', { searchBtn: this.searchBtn, cityInput: this.cityInput });
        }
    }

    async search() {
        const city = this.cityInput?.value?.trim();
        console.log('Searching for:', city);

        if (!city) {
            this.showError('Please enter a city name');
            return;
        }

        if (this.API_KEY === 'your_actual_api_key_here') {
            this.showError('Please add your API key or click "Try Demo"');
            return;
        }

        try {
            this.showLoading(true);
            this.hideError();

            const [currentWeather, forecast] = await Promise.all([
                this.fetchWeather(city),
                this.fetchForecast(city)
            ]);

            this.displayWeather(currentWeather);
            this.displayForecast(forecast);
            this.showWeatherDisplay();
            console.log('Weather data displayed for:', city);
        } catch (error) {
            console.error('Weather fetch error:', error);
            this.showError('Failed to get weather data. Please try again.');
        } finally {
            this.showLoading(false);
        }
    }

    async fetchWeather(city) {
        const url = `${this.BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${this.API_KEY}&units=metric`;
        const response = await fetch(url);

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('City not found');
            }
            throw new Error('Failed to fetch weather');
        }

        return response.json();
    }

    async fetchForecast(city) {
        const url = `${this.BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${this.API_KEY}&units=metric`;
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Failed to fetch forecast');
        }

        return response.json();
    }

    displayWeather(data) {
        if (this.cityName) this.cityName.textContent = `${data.name}, ${data.sys.country}`;
        if (this.currentTemp) this.currentTemp.textContent = Math.round(data.main.temp);
        if (this.weatherDesc) this.weatherDesc.textContent = data.weather[0].description;
        if (this.feelsLike) this.feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
        if (this.humidity) this.humidity.textContent = `${data.main.humidity}%`;
        if (this.windSpeed) this.windSpeed.textContent = `${data.wind.speed} m/s`;
        if (this.pressure) this.pressure.textContent = `${data.main.pressure} hPa`;
    }

    displayForecast(data) {
        if (!this.forecastGrid) return;

        const dailyData = this.groupByDay(data.list);
        this.forecastGrid.innerHTML = '';

        dailyData.slice(0, 5).forEach((forecast, index) => {
            const item = this.createForecastItem(forecast, index === 0);
            this.forecastGrid.appendChild(item);
        });
    }

    groupByDay(list) {
        const grouped = {};

        list.forEach(item => {
            const date = new Date(item.dt * 1000);
            const day = date.toDateString();

            if (!grouped[day] || date.getHours() === 12) {
                grouped[day] = item;
            }
        });

        return Object.values(grouped);
    }

    createForecastItem(forecast, isToday) {
        const div = document.createElement('div');
        div.className = 'forecast-item';

        const date = new Date(forecast.dt * 1000);
        const dayName = isToday ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'long' });
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        div.innerHTML = `
            <div class="forecast-date">${dayName}<br>${dateStr}</div>
            <div class="forecast-temp">${Math.round(forecast.main.temp)}°C</div>
            <div class="forecast-desc">${forecast.weather[0].description}</div>
        `;

        return div;
    }

    showLoading(show) {
        if (this.loadingSpinner) {
            this.loadingSpinner.style.display = show ? 'flex' : 'none';
        }
        if (this.searchBtn) {
            this.searchBtn.disabled = show;
            this.searchBtn.textContent = show ? 'Loading...' : 'Get Weather';
        }
    }

    showError(message) {
        if (this.errorMessage) {
            this.errorMessage.textContent = message;
            this.errorMessage.style.display = 'block';
        }
        if (this.weatherDisplay) {
            this.weatherDisplay.classList.remove('show');
        }
    }

    hideError() {
        if (this.errorMessage) {
            this.errorMessage.style.display = 'none';
        }
    }

    showWeatherDisplay() {
        if (this.weatherDisplay) {
            this.weatherDisplay.classList.add('show');
        }
    }

    updateTime() {
        if (!this.currentTime) return;

        const now = new Date();
        const time = now.toLocaleTimeString('en-US', {
            hour12: true,
            hour: 'numeric',
            minute: '2-digit'
        });
        const date = now.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric'
        });

        this.currentTime.textContent = `${date} • ${time}`;
    }

    startClock() {
        setInterval(() => {
            this.updateTime();
        }, 60000);
    }

    createDemoButton() {
        const btn = document.createElement('button');
        btn.textContent = 'Try Demo';
        btn.className = 'demo-btn';
        btn.onclick = () => this.showDemo();
        document.body.appendChild(btn);
    }

    showDemo() {
        const demoWeather = {
            name: 'Tokyo',
            sys: { country: 'JP' },
            main: {
                temp: 24,
                feels_like: 26,
                humidity: 68,
                pressure: 1015
            },
            weather: [{ description: 'partly cloudy' }],
            wind: { speed: 2.8 }
        };

        const demoForecast = {
            list: [
                { dt: Date.now() / 1000, main: { temp: 24 }, weather: [{ description: 'partly cloudy' }] },
                { dt: Date.now() / 1000 + 86400, main: { temp: 27 }, weather: [{ description: 'sunny' }] },
                { dt: Date.now() / 1000 + 172800, main: { temp: 21 }, weather: [{ description: 'light rain' }] },
                { dt: Date.now() / 1000 + 259200, main: { temp: 25 }, weather: [{ description: 'clear sky' }] },
                { dt: Date.now() / 1000 + 345600, main: { temp: 23 }, weather: [{ description: 'cloudy' }] }
            ]
        };

        this.displayWeather(demoWeather);
        this.displayForecast(demoForecast);
        this.showWeatherDisplay();
        if (this.cityInput) {
            this.cityInput.value = 'Tokyo';
        }
        console.log('Demo mode activated');
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    try {
        new WeatherApp();
    } catch (error) {
        console.error('Failed to initialize weather app:', error);
    }
});