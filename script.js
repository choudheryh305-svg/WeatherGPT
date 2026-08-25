let weatherInfo = null
async function getWeather() {
    const city = document.getElementById("city").value.trim();

    if (city === "") {
        alert("Please enter a city");
        return;
    }

    const weatherBox = document.getElementById("weather");
    weatherBox.innerHTML = "⏳ Getting weather...";

    try {
        // Find city coordinates
        const locationResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        const locationData = await locationResponse.json();

        if (!locationData.results) {
            weatherBox.innerHTML = "❌ City not found.";
            return;
        }

        const location = locationData.results[0];

        // Get current weather + 5-day forecast
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=5&timezone=auto`
        );

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;
        const daily = weatherData.daily;
weatherInfo = {
    city: location.name,
    country: location.country,
    temperature: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    wind: current.wind_speed_10m,
    rainChance: daily.precipitation_probability_max[0]
};
        let forecastHTML = "";

        for (let i = 0; i < 5; i++) {
            const date = new Date(daily.time[i]);

            const dayName = date.toLocaleDateString("en-US", {
                weekday: "short"
            });

            forecastHTML += `
                <div class="forecast-card">
                    <h3>${dayName}</h3>
                    <p>🌡️ ${daily.temperature_2m_max[i]}°C</p>
                    <p>🌡️ ${daily.temperature_2m_min[i]}°C</p>
                    <p>🌧️ Rain: ${daily.precipitation_probability_max[i]}%</p>
                </div>
            `;
        }

        weatherBox.innerHTML = `
            <h2>📍 ${location.name}, ${location.country}</h2>

            <h1>🌡️ ${current.temperature_2m}°C</h1>

            <p>Feels like: ${current.apparent_temperature}°C</p>
            <p>💧 Humidity: ${current.relative_humidity_2m}%</p>
            <p>💨 Wind: ${current.wind_speed_10m} km/h</p>

            <hr>

            <h2>📅 5-Day Forecast</h2>

            <div class="forecast">
                ${forecastHTML}
            </div>
        `;

    } catch (error) {
        console.error(error);

        weatherBox.innerHTML =
            "❌ Something went wrong. Check your internet connection.";
    }
}
function askWeatherGPT() {

    const input = document.getElementById("user-question");
    const question = input.value.trim().toLowerCase();

    if (question === "") {
        return;
    }

    const chatBox = document.getElementById("chat-box");

    chatBox.innerHTML += `
        <div class="user-message">
            <strong>You:</strong> ${question}
        </div>
    `;

    let answer;

    if (!weatherInfo) {
        answer = "🌦️ Please search for a city first so I can check its weather.";
    }

    else if (
        question.includes("temperature") ||
        question.includes("hot") ||
        question.includes("cold")
    ) {
        answer =
            `🌡️ The current temperature in ${weatherInfo.city} is ` +
            `${weatherInfo.temperature}°C. It feels like ` +
            `${weatherInfo.feelsLike}°C.`;
    }

    else if (question.includes("humidity")) {
        answer =
            `💧 The humidity in ${weatherInfo.city} is ` +
            `${weatherInfo.humidity}%.`;
    }

    else if (
        question.includes("wind") ||
        question.includes("wind speed")
    ) {
        answer =
            `💨 The current wind speed is ` +
            `${weatherInfo.wind} km/h.`;
    }

    else if (
        question.includes("rain") ||
        question.includes("umbrella")
    ) {
        answer =
            `🌧️ Today's rain probability is approximately ` +
            `${weatherInfo.rainChance}%.`;
    }

    else if (
        question.includes("weather") ||
        question.includes("how is")
    ) {
        answer =
            `🌤️ In ${weatherInfo.city}, it's currently ` +
            `${weatherInfo.temperature}°C, with humidity at ` +
            `${weatherInfo.humidity}% and wind speed of ` +
            `${weatherInfo.wind} km/h.`;
    }

    else {
    answer =
        `🌦️ Here's the current weather in ${weatherInfo.city}: ` +
        `${weatherInfo.temperature}°C, humidity ${weatherInfo.humidity}%, ` +
        `wind ${weatherInfo.wind} km/h, and rain probability ` +
        `${weatherInfo.rainChance}%.`;
}

    chatBox.innerHTML += `
        <div class="bot-message">
            <strong>WeatherGPT:</strong> ${answer}
        </div>
    `;

    input.value = "";
    chatBox.scrollTop = chatBox.scrollHeight;
}