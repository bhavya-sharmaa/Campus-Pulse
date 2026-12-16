import { useState, useEffect } from 'react';

const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=30.516&longitude=76.659&current=temperature_2m,wind_speed_10m,weather_code';

// Turn the weather code from the API into an icon + text
function describeWeather(code) {
  if (code === 0) return { icon: '☀️', text: 'Clear sky' };
  if (code <= 3) return { icon: '⛅', text: 'Partly cloudy' };
  if (code <= 48) return { icon: '🌫️', text: 'Foggy' };
  if (code <= 67) return { icon: '🌧️', text: 'Rain' };
  if (code <= 77) return { icon: '❄️', text: 'Snow' };
  if (code <= 82) return { icon: '🌦️', text: 'Showers' };
  return { icon: '⛈️', text: 'Thunderstorm' };
}

export default function WeatherCard() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    async function loadWeather() {
      try {
        const res = await fetch(WEATHER_URL);
        if (!res.ok) throw new Error('Weather service is unavailable');
        const json = await res.json();
        setWeather(json.current);
        setError('');
      } catch {
        setError('Could not load weather');
      }
      setLoading(false);
    }
    loadWeather();
  }, [attempt]);

  const retry = () => {
    setLoading(true);
    setAttempt(attempt + 1);
  };

  const info = weather ? describeWeather(weather.weather_code) : null;

  return (
    <div className="glass-card weather-card">
      <span className="weather-title">🚶 Walking weather on campus</span>
      {loading && <span className="weather-text">Checking sky…</span>}
      {error && (
        <>
          <span className="weather-text">{error}</span>
          <button type="button" className="chip-btn" onClick={retry}>
            Retry
          </button>
        </>
      )}
      {weather && !error && (
        <span className="weather-text">
          {info.icon} {Math.round(weather.temperature_2m)}°C • {info.text} • Wind{' '}
          {Math.round(weather.wind_speed_10m)} km/h
        </span>
      )}
    </div>
  );
}
