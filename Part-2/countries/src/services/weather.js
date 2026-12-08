import axios from "axios";

const baseUrl = "https://api.openweathermap.org/data/2.5/weather";

const getWeather = (lat, lon) => {
  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;

  const request = axios.get(baseUrl, {
    params: {
      lat,
      lon,
      appid: apiKey,
      units: "metric",
    },
  });

  return request.then((response) => response.data);
};

export default { getWeather };
