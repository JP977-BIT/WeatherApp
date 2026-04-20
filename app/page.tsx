"use client";

import React, { useState, useEffect } from "react";

const WHomeScreen = () => {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [justSelected, setJustSelected] = useState(false);

  // Debounced city search - fires whenever query changes
  useEffect(() => {
    if (justSelected) {
      setJustSelected(false);
      return;
    }

    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/geo?q=${query}`);
        const data = await res.json();
        setSuggestions(data);
        setShowDropdown(true);
      } catch {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelectCity = async (city: any) => {
    setJustSelected(true);
    setQuery(`${city.name}, ${city.country}`);
    setShowDropdown(false);
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/weather?city=${city.name}&country=${city.country}`,
      );

      if (!response.ok) {
        throw new Error("Could not find weather for that location.");
      }

      const data = await response.json();
      setWeather(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-gray-100 flex flex-col items-center p-6">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            ⛅ Weather
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Live weather for any city
          </p>
        </div>

        {/* Search with typeahead */}
        <div className="relative mb-6">
          <input
            type="text"
            placeholder="Start typing a city..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.length >= 2 && setShowDropdown(true)}
            onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
            className="w-full bg-[#161b22] border border-[#30363d] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 transition-colors"
          />

          {/* Dropdown */}
          {showDropdown && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#1c2128] border border-[#30363d] rounded-lg overflow-hidden z-10 shadow-xl">
              {suggestions.map((city, idx) => (
                <div
                  key={idx}
                  onMouseDown={() => handleSelectCity(city)}
                  className="px-4 py-3 hover:bg-[#21262d] cursor-pointer transition-colors border-b border-[#21262d] last:border-0"
                >
                  <div className="text-sm font-semibold text-white">
                    {city.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {city.state ? `${city.state}, ` : ""}
                    {city.country}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Loading state */}
        {loading && (
          <div className="text-center py-12 text-blue-400 text-sm animate-pulse">
            Fetching weather data...
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-[#160a0a] border border-[#6e1111] text-red-400 rounded-lg px-4 py-3 text-sm text-center">
            {error}
          </div>
        )}

        {/* Weather card */}
        {weather && !loading && (
          <div className="bg-[#161b22] border border-[#30363d] rounded-2xl p-6 animate-fade-in">
            <div className="text-sm text-gray-400 mb-3 flex items-center gap-1.5">
              <span>📍</span>
              <span>
                {weather.name}, {weather.sys.country}
              </span>
            </div>

            <div className="flex items-center gap-4 mb-2">
              <div className="text-6xl font-bold tracking-tighter text-white">
                {Math.round(weather.main.temp)}°
              </div>
              <img
                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`}
                alt={weather.weather[0].description}
                className="w-20 h-20"
              />
            </div>

            <div className="text-base text-gray-400 capitalize mb-1">
              {weather.weather[0].description}
            </div>
            <div className="text-sm text-gray-500">
              Feels like {Math.round(weather.main.feels_like)}°C
            </div>

            <div className="grid grid-cols-3 gap-2 mt-5">
              <div className="bg-[#0d1117] border border-[#30363d] rounded-xl p-4 text-center">
                <div className="text-xs uppercase tracking-wider text-gray-500 mb-1.5">
                  Humidity
                </div>
                <div className="text-2xl font-bold text-white">
                  {weather.main.humidity}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">%</div>
              </div>
              <div className="bg-[#0d1117] border border-[#30363d] rounded-xl p-4 text-center">
                <div className="text-xs uppercase tracking-wider text-gray-500 mb-1.5">
                  Wind
                </div>
                <div className="text-2xl font-bold text-white">
                  {Math.round(weather.wind.speed * 3.6)}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">km/h</div>
              </div>
              <div className="bg-[#0d1117] border border-[#30363d] rounded-xl p-4 text-center">
                <div className="text-xs uppercase tracking-wider text-gray-500 mb-1.5">
                  Pressure
                </div>
                <div className="text-2xl font-bold text-white">
                  {weather.main.pressure}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">hPa</div>
              </div>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!weather && !loading && !error && (
          <div className="text-center py-12 text-gray-500 text-sm">
            Start typing a city to see live weather ☁️
          </div>
        )}
      </div>
    </div>
  );
};

export default WHomeScreen;
