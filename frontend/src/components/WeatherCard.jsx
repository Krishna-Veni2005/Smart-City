import React, { useState, useEffect } from 'react';

export default function WeatherCard() {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const apiKey = import.meta.env.VITE_OPENWEATHER_KEY;
        const city = 'Hyderabad';
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );
        const json = await res.json();
        setData({
          temp: Math.round(json.main.temp),
          condition: json.weather[0].main,
          city: json.name,
        });
      } catch (err) {
        console.error('Weather fetch failed:', err);
        setData({ temp: '--', condition: 'Unavailable', city: 'Unknown' });
      }
    };
    fetchWeather();
  }, []);

  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md h-full">
      <h3 className="mb-4 text-xl font-semibold text-slate-800 flex items-center gap-2">
        <span className="text-blue-500">🌤️</span> Weather
      </h3>
      {!data ? (
        <p className="text-sm text-slate-500 animate-pulse">Loading local weather...</p>
      ) : (
        <div className="flex flex-col h-full justify-center pb-4">
          <div className="text-5xl font-bold tracking-tight text-slate-900 mb-2">{data.temp}°C</div>
          <div className="text-lg text-slate-600 font-medium">{data.condition}</div>
          <div className="text-sm text-slate-400 mt-1">{data.city} Local Time</div>
        </div>
      )}
    </div>
  );
}
