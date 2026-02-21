class WeatherAPI {
    constructor() {
        // Use a default key if WEATHER_API_KEY is not defined globally
        this.apiKey = typeof WEATHER_API_KEY !== 'undefined' ? WEATHER_API_KEY : "18c6374fa7ae45a9b5854018262102";
        this.searchBar = document.querySelector(".searchbar");
        this.searchBtn = document.querySelector(".search button");
        this.weatherContainer = document.querySelector(".weather");

        this.init();
    }

    init() {
        this.searchBtn.addEventListener("click", () => this.search());
        this.searchBar.addEventListener("keyup", (event) => {
            if (event.key === "Enter") this.search();
        });

        // Initial weather
        this.fetchWeather("Durgapur");
    }

    async fetchWeather(city) {
        try {
            this.weatherContainer.classList.add("loading");
            // Using weatherapi.com endpoint
            const response = await fetch(
                `https://api.weatherapi.com/v1/current.json?key=${this.apiKey}&q=${city}&aqi=no`
            );

            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    throw new Error("Invalid API Key. Please check your WeatherAPI.com account.");
                } else if (response.status === 400) {
                    throw new Error("City not found");
                } else {
                    throw new Error("Unable to fetch weather data");
                }
            }

            const data = await response.json();
            this.displayWeather(data);
        } catch (error) {
            console.error("Weather App Error:", error);
            this.handleError(error.message);
        } finally {
            this.weatherContainer.classList.remove("loading");
        }
    }

    displayWeather(data) {
        const { name } = data.location;
        const { temp_c, humidity, wind_kph } = data.current;
        const { icon, text } = data.current.condition;
        const conditionText = text.toLowerCase();

        document.querySelector(".city").innerText = `Weather in ${name}`;
        // Weatherapi icon comes as //cdn... so we prepend https:
        document.querySelector(".icon").src = `https:${icon.replace("64x64", "128x128")}`;
        document.querySelector(".description").innerText = text;
        document.querySelector(".temp").innerText = `${Math.round(temp_c)}°C`;
        document.querySelector(".humidity span").innerText = `Humidity: ${humidity}%`;
        document.querySelector(".wind span").innerText = `Wind speed: ${wind_kph} km/h`;

        // Dynamic background mapping
        const backgrounds = {
            sunny: "1533324262312-d7fe501f60b6",
            clear: "1504608524841-42fe6f032b4b",
            cloudy: "1483728642387-6c3bdd6c93e5",
            overcast: "1483728642387-6c3bdd6c93e5",
            partly: "1483728642387-6c3bdd6c93e5",
            rain: "1515694346937-94d85e41e6f0",
            drizzle: "1515694346937-94d85e41e6f0",
            snow: "1483664852085-c3968a4a0210",
            mist: "1485236715598-385219f07417",
            fog: "1485236715598-385219f07417",
            thunder: "1551235086-f4a974650614"
        };

        // Find match in our mapping or use default
        let photoId = backgrounds.clear;
        for (const key in backgrounds) {
            if (conditionText.includes(key)) {
                photoId = backgrounds[key];
                break;
            }
        }

        const imageUrl = `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=1600&q=80`;

        // Preload image to ensure it exists and avoid flicker
        const img = new Image();
        img.src = imageUrl;
        img.onload = () => {
            document.body.style.backgroundImage = `url('${imageUrl}')`;
        };
        img.onerror = () => {
            console.warn("Failed to load background image, using fallback.");
            document.body.style.backgroundImage = `url('https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&w=1600&q=80')`;
        };
    }

    handleError(message) {
        document.querySelector(".city").innerText = message;
        document.querySelector(".temp").innerText = "";
        document.querySelector(".description").innerText = "Please try searching again.";
    }

    search() {
        const city = this.searchBar.value.trim();
        if (city) {
            this.fetchWeather(city);
        }
    }
}

// Initialize the app
const weatherApp = new WeatherAPI();
