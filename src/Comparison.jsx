import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import HeaderSearch from './HeaderSearch';
import axios from 'axios';

const COLORS = [
    { bg: 'bg-blue-500', text: 'text-blue-500', light: 'bg-blue-50 dark:bg-blue-900/20' },
    { bg: 'bg-orange-500', text: 'text-orange-500', light: 'bg-orange-50 dark:bg-orange-900/20' },
    { bg: 'bg-emerald-500', text: 'text-emerald-500', light: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { bg: 'bg-purple-500', text: 'text-purple-500', light: 'bg-purple-50 dark:bg-purple-900/20' },
    { bg: 'bg-rose-500', text: 'text-rose-500', light: 'bg-rose-50 dark:bg-rose-900/20' },
    { bg: 'bg-cyan-500', text: 'text-cyan-500', light: 'bg-cyan-50 dark:bg-cyan-900/20' },
    { bg: 'bg-amber-500', text: 'text-amber-500', light: 'bg-amber-50 dark:bg-amber-900/20' },
    { bg: 'bg-indigo-500', text: 'text-indigo-500', light: 'bg-indigo-50 dark:bg-indigo-900/20' },
];

const getWeatherIcon = (code, isDay = 1) => {
    if (code === 0) return isDay ? 'wb_sunny' : 'clear_night';
    if (code >= 1 && code <= 3) return isDay ? 'partly_cloudy_day' : 'partly_cloudy_night';
    if (code >= 45 && code <= 48) return 'foggy';
    if (code >= 51 && code <= 67) return 'rainy';
    if (code >= 71 && code <= 77) return 'cloudy_snowing';
    if (code >= 80 && code <= 82) return 'rainy';
    if (code >= 95) return 'thunderstorm';
    return 'cloud';
};

const getWeatherLabel = (code) => {
    if (code === 0) return 'Clear';
    if (code >= 1 && code <= 3) return 'Cloudy';
    if (code >= 45 && code <= 48) return 'Fog';
    if (code >= 51 && code <= 67) return 'Rain';
    if (code >= 71 && code <= 77) return 'Snow';
    if (code >= 80 && code <= 82) return 'Showers';
    if (code >= 95) return 'Storm';
    return 'Unknown';
};

const getCountryFlag = (cc) => {
    if (!cc || cc.length !== 2) return '';
    return String.fromCodePoint(...cc.toUpperCase().split('').map(c => 127397 + c.charCodeAt(0)));
};

const fetchCityWeather = async (lat, lon) => {
    const [weatherRes, aqiRes] = await Promise.all([
        axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation,is_day&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`),
        axios.get(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi&timezone=auto`)
    ]);
    return { weather: weatherRes.data, aqi: aqiRes.data };
};

// Comparison metric row with multiple bars
const CompareMetric = ({ label, icon, cities, getValue, unitSuffix = '' }) => {
    const values = cities.map(c => c.data ? getValue(c.data) : null);
    const validValues = values.filter(v => v !== null && v !== undefined);
    const max = validValues.length > 0 ? Math.max(...validValues.map(Math.abs), 1) : 1;

    return (
        <div className="py-4 border-b border-slate-100 dark:border-slate-800 last:border-0">
            <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-sm text-slate-400">{icon}</span>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</span>
            </div>
            <div className="space-y-2">
                {cities.map((city, idx) => {
                    const val = values[idx];
                    const pct = val !== null ? (Math.abs(val) / max) * 100 : 0;
                    const color = COLORS[idx % COLORS.length];
                    return (
                        <div key={city.id} className="flex items-center gap-3">
                            <div className="flex items-center gap-2 w-28 flex-shrink-0">
                                <div className={`w-2 h-2 rounded-full ${color.bg} flex-shrink-0`}></div>
                                <span className="text-[11px] font-bold text-slate-500 truncate">{city.location.name}</span>
                            </div>
                            <span className="text-sm font-black text-slate-800 dark:text-slate-100 w-16 text-right flex-shrink-0">
                                {val !== null ? `${val}${unitSuffix}` : '--'}
                            </span>
                            <div className="flex-1 h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className={`h-full ${color.bg} rounded-full transition-all duration-700 ease-out`} style={{ width: `${pct}%` }}></div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const Comparison = () => {
    // Each city: { id, location, data, loading }
    const [cities, setCities] = useState([
        { id: 'slot-1', location: null, data: null, loading: false },
        { id: 'slot-2', location: null, data: null, loading: false },
    ]);

    const handleSelectCity = async (slotId, location) => {
        // Set loading
        setCities(prev => prev.map(c => c.id === slotId ? { ...c, location, loading: true, data: null } : c));
        try {
            const data = await fetchCityWeather(location.latitude, location.longitude);
            setCities(prev => prev.map(c => c.id === slotId ? { ...c, data, loading: false } : c));
        } catch (e) {
            console.error(e);
            setCities(prev => prev.map(c => c.id === slotId ? { ...c, loading: false } : c));
        }
    };

    const addSlot = () => {
        if (cities.length >= 8) return;
        setCities(prev => [...prev, { id: `slot-${Date.now()}`, location: null, data: null, loading: false }]);
    };

    const removeSlot = (slotId) => {
        if (cities.length <= 2) return;
        setCities(prev => prev.filter(c => c.id !== slotId));
    };

    const loadedCities = cities.filter(c => c.data && c.location);
    const hasComparison = loadedCities.length >= 2;

    return (
        <div className="flex h-screen w-full flex-col">
            <Header />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 px-4 py-8 lg:px-40 overflow-y-auto">
                <Sidebar className="hidden lg:flex lg:col-span-3 shadow-sm border border-slate-200/60 dark:border-slate-800" />
                <main className="lg:col-span-9 space-y-8 pb-12">
                    {/* Title */}
                    <div>
                        <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100">Compare Weather</h2>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">
                            Add multiple cities and compare their weather conditions side by side.
                        </p>
                    </div>

                    {/* City Search Slots */}
                    <div className="space-y-3">
                        {cities.map((city, idx) => {
                            const color = COLORS[idx % COLORS.length];
                            return (
                                <div key={city.id} className="flex items-center gap-3" style={{ animation: 'slideDown 0.3s ease-out' }}>
                                    <div className={`w-4 h-4 rounded-full ${color.bg} flex-shrink-0 shadow-sm`}></div>
                                    <div className="flex-1 relative" style={{ zIndex: 50 - idx }}>
                                        <HeaderSearch
                                            onLocationSelect={(loc) => handleSelectCity(city.id, loc)}
                                            className="relative w-full"
                                            placeholder={city.location ? `${city.location.name}, ${city.location.country || ''} — change...` : `Search city ${idx + 1}...`}
                                        />
                                    </div>
                                    {city.loading && (
                                        <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-primary flex-shrink-0"></div>
                                    )}
                                    {city.location && !city.loading && (
                                        <span className="material-symbols-outlined text-green-500 text-lg flex-shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                                    )}
                                    {cities.length > 2 && (
                                        <button
                                            onClick={() => removeSlot(city.id)}
                                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-colors flex-shrink-0"
                                            title="Remove"
                                        >
                                            <span className="material-symbols-outlined text-lg">delete</span>
                                        </button>
                                    )}
                                </div>
                            );
                        })}

                        {/* Add City Button */}
                        {cities.length < 8 && (
                            <button
                                onClick={addSlot}
                                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-slate-400 hover:text-primary hover:border-primary/40 transition-colors"
                            >
                                <span className="material-symbols-outlined text-lg">add_circle</span>
                                <span className="text-sm font-bold">Add another city</span>
                                <span className="text-[10px] text-slate-400">({cities.length}/8)</span>
                            </button>
                        )}
                    </div>

                    {/* City Summary Cards */}
                    {loadedCities.length > 0 && (
                        <div className={`grid gap-4 ${loadedCities.length === 1 ? 'grid-cols-1' : loadedCities.length === 2 ? 'grid-cols-1 md:grid-cols-2' : loadedCities.length <= 4 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2 md:grid-cols-4'}`}>
                            {loadedCities.map((city, idx) => {
                                const cur = city.data.weather.current;
                                const daily = city.data.weather.daily;
                                const color = COLORS[cities.indexOf(city) % COLORS.length];
                                return (
                                    <div key={city.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm text-center relative overflow-hidden">
                                        {/* Color stripe */}
                                        <div className={`absolute top-0 left-0 right-0 h-1 ${color.bg}`}></div>
                                        <div className="mt-2">
                                            <span className="text-lg">{getCountryFlag(city.location.country_code)}</span>
                                            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 truncate mt-1">{city.location.name}</h4>
                                            <p className="text-[10px] text-slate-400 truncate">{[city.location.admin1, city.location.country].filter(Boolean).join(', ')}</p>
                                        </div>
                                        <span className="material-symbols-outlined text-4xl text-primary my-3 block" style={{ fontVariationSettings: "'FILL' 1" }}>
                                            {getWeatherIcon(cur.weather_code, cur.is_day)}
                                        </span>
                                        <p className="text-3xl font-black text-slate-900 dark:text-slate-100">{Math.round(cur.temperature_2m)}°</p>
                                        <p className="text-xs text-slate-500 mt-0.5">{getWeatherLabel(cur.weather_code)}</p>
                                        {daily && (
                                            <p className="text-[10px] text-slate-400 mt-1">
                                                H:{Math.round(daily.temperature_2m_max[0])}° L:{Math.round(daily.temperature_2m_min[0])}°
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Comparison Bars — only when 2+ cities loaded */}
                    {hasComparison && (
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Detailed Comparison</h3>
                                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                                    {loadedCities.length} cities
                                </span>
                            </div>
                            {/* Legend */}
                            <div className="flex flex-wrap gap-3 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                                {loadedCities.map((city, idx) => {
                                    const color = COLORS[cities.indexOf(city) % COLORS.length];
                                    return (
                                        <div key={city.id} className="flex items-center gap-1.5">
                                            <div className={`w-2.5 h-2.5 rounded-full ${color.bg}`}></div>
                                            <span className="text-[11px] font-bold text-slate-500">{city.location.name}</span>
                                        </div>
                                    );
                                })}
                            </div>

                            <CompareMetric label="Temperature" icon="thermostat" cities={loadedCities} getValue={d => Math.round(d.weather.current.temperature_2m)} unitSuffix="°C" />
                            <CompareMetric label="Feels Like" icon="device_thermostat" cities={loadedCities} getValue={d => Math.round(d.weather.current.apparent_temperature)} unitSuffix="°C" />
                            <CompareMetric label="Humidity" icon="humidity_percentage" cities={loadedCities} getValue={d => d.weather.current.relative_humidity_2m} unitSuffix="%" />
                            <CompareMetric label="Wind Speed" icon="air" cities={loadedCities} getValue={d => Math.round(d.weather.current.wind_speed_10m)} unitSuffix=" km/h" />
                            <CompareMetric label="Precipitation" icon="water_drop" cities={loadedCities} getValue={d => d.weather.current.precipitation} unitSuffix=" mm" />
                            <CompareMetric label="UV Index" icon="wb_sunny" cities={loadedCities} getValue={d => d.weather.daily?.uv_index_max?.[0] ?? null} unitSuffix="" />
                            <CompareMetric label="Air Quality (AQI)" icon="eco" cities={loadedCities} getValue={d => d.aqi?.current?.us_aqi ? Math.round(d.aqi.current.us_aqi) : null} unitSuffix="" />
                        </div>
                    )}

                    {/* Comparison Table */}
                    {hasComparison && (
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                            <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
                                <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary">table_chart</span>
                                    Summary Table
                                </h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 dark:bg-slate-800/50">
                                        <tr>
                                            <th className="px-5 py-3 text-xs font-bold text-slate-400 uppercase">Metric</th>
                                            {loadedCities.map((city, idx) => {
                                                const color = COLORS[cities.indexOf(city) % COLORS.length];
                                                return (
                                                    <th key={city.id} className="px-5 py-3 text-xs font-bold text-slate-400 uppercase">
                                                        <div className="flex items-center gap-1.5">
                                                            <div className={`w-2 h-2 rounded-full ${color.bg}`}></div>
                                                            {city.location.name}
                                                        </div>
                                                    </th>
                                                );
                                            })}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {[
                                            { label: 'Temperature', get: d => `${Math.round(d.weather.current.temperature_2m)}°C` },
                                            { label: 'Feels Like', get: d => `${Math.round(d.weather.current.apparent_temperature)}°C` },
                                            { label: 'Condition', get: d => getWeatherLabel(d.weather.current.weather_code) },
                                            { label: 'Humidity', get: d => `${d.weather.current.relative_humidity_2m}%` },
                                            { label: 'Wind', get: d => `${Math.round(d.weather.current.wind_speed_10m)} km/h` },
                                            { label: 'Precipitation', get: d => `${d.weather.current.precipitation} mm` },
                                            { label: 'High / Low', get: d => d.weather.daily ? `${Math.round(d.weather.daily.temperature_2m_max[0])}° / ${Math.round(d.weather.daily.temperature_2m_min[0])}°` : '--' },
                                            { label: 'UV Index', get: d => d.weather.daily?.uv_index_max?.[0] ?? '--' },
                                            { label: 'AQI', get: d => d.aqi?.current?.us_aqi ? Math.round(d.aqi.current.us_aqi) : '--' },
                                        ].map(row => (
                                            <tr key={row.label} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                                <td className="px-5 py-3 text-sm font-bold text-slate-600 dark:text-slate-300">{row.label}</td>
                                                {loadedCities.map(city => (
                                                    <td key={city.id} className="px-5 py-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                                                        {row.get(city.data)}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Empty state */}
                    {!hasComparison && (
                        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                            <span className="material-symbols-outlined text-5xl text-slate-300 dark:text-slate-600 mb-3">compare</span>
                            <h3 className="text-lg font-bold text-slate-500">Search at least 2 cities to compare</h3>
                            <p className="text-xs text-slate-400 mt-2">You can compare up to 8 cities at once</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default Comparison;
