import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './Sidebar';
import Header from './Header';
import SavedLocationsWidget from './SavedLocationsWidget';
import { useSavedLocations } from './SavedLocationsContext';

// Bookmark button for saving a location
const SaveBookmarkButton = ({ location }) => {
    const { addLocation, removeLocation, isLocationSaved } = useSavedLocations();
    if (!location) return null;
    const saved = isLocationSaved(location.id);
    return (
        <button
            onClick={() => saved ? removeLocation(location.id) : addLocation(location)}
            className={`p-1.5 rounded-lg transition-colors ${saved ? 'text-primary hover:bg-primary/10' : 'text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 hover:text-primary'}`}
            title={saved ? 'Remove from saved' : 'Save location'}
        >
            <span className="material-symbols-outlined text-lg" style={saved ? { fontVariationSettings: "'FILL' 1" } : {}}>
                bookmark
            </span>
        </button>
    );
};

const Weather = () => {
    const [weatherData, setWeatherData] = useState(null);
    const [airQualityData, setAirQualityData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [locationName, setLocationName] = useState("Locating...");
    const [weatherError, setWeatherError] = useState(null);
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [showLocationBanner, setShowLocationBanner] = useState(false);

    const getCountryFlag = (countryCode) => {
        if (!countryCode || countryCode.length !== 2) return '';
        const codePoints = countryCode.toUpperCase().split('').map(char => 127397 + char.charCodeAt(0));
        return String.fromCodePoint(...codePoints);
    };

    const formatPopulation = (pop) => {
        if (!pop) return null;
        if (pop >= 1000000) return `${(pop / 1000000).toFixed(1)}M`;
        if (pop >= 1000) return `${(pop / 1000).toFixed(0)}K`;
        return pop.toString();
    };

    useEffect(() => {
        const fetchWeather = async (lat, lon) => {
            try {
                try {
                    const geoRes = await axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
                    const city = geoRes.data.city || geoRes.data.locality || "Unknown Location";
                    const country = geoRes.data.countryCode || "";
                    setLocationName(country ? `${city}, ${country}` : city);
                } catch (err) {
                    console.error("Error fetching location name", err);
                    setLocationName("Current Location");
                }

                const [weatherRes, aqiRes] = await Promise.all([
                    axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`),
                    axios.get(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm10,pm2_5,carbon_monoxide,sulphur_dioxide,ozone,us_aqi&timezone=auto`)
                ]);

                setWeatherData(weatherRes.data);
                setAirQualityData(aqiRes.data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching weather data:", error);
                setWeatherError("Failed to fetch weather data.");
                setLoading(false);
            }
        };

        const getLocation = () => {
            if ("geolocation" in navigator) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        fetchWeather(position.coords.latitude, position.coords.longitude);
                    },
                    (error) => {
                        console.error("Geolocation error:", error);
                        setLocationName("San Francisco, US (Default)");
                        fetchWeather(37.7749, -122.4194);
                    }
                );
            } else {
                setLocationName("San Francisco, US (Default)");
                fetchWeather(37.7749, -122.4194);
            }
        };

        getLocation();
    }, []);

    const handleLocationSelect = async (location) => {
        setLoading(true);
        setSelectedLocation(location);
        setShowLocationBanner(true);
        try {
            const admin = location.admin1 || location.country || "";
            setLocationName(`${location.name}${admin ? `, ${admin}` : ''}`);

            const [weatherRes, aqiRes] = await Promise.all([
                axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`),
                axios.get(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${location.latitude}&longitude=${location.longitude}&current=pm10,pm2_5,carbon_monoxide,sulphur_dioxide,ozone,us_aqi&timezone=auto`)
            ]);

            setWeatherData(weatherRes.data);
            setAirQualityData(aqiRes.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching weather data:", error);
            setWeatherError("Failed to fetch weather data for new location.");
            setLoading(false);
        }
    };

    const getWeatherInfo = (code, isDay = 1) => {
        if (code === 0) return { icon: isDay ? 'wb_sunny' : 'clear_night', color: isDay ? 'text-yellow-400' : 'text-slate-400', label: 'Clear Sky' };
        if (code === 1 || code === 2 || code === 3) return { icon: isDay ? 'partly_cloudy_day' : 'partly_cloudy_night', color: 'text-slate-400', label: 'Partly Cloudy' };
        if (code >= 45 && code <= 48) return { icon: 'foggy', color: 'text-slate-400', label: 'Foggy' };
        if (code >= 51 && code <= 67) return { icon: 'rainy', color: 'text-blue-400', label: 'Rain' };
        if (code >= 71 && code <= 77) return { icon: 'cloudy_snowing', color: 'text-blue-200', label: 'Snow' };
        if (code >= 80 && code <= 82) return { icon: 'rainy', color: 'text-blue-400', label: 'Showers' };
        if (code >= 95) return { icon: 'thunderstorm', color: 'text-purple-500', label: 'Thunder' };
        return { icon: 'cloud', color: 'text-slate-400', label: 'Cloudy' };
    };

    if (loading || (!weatherData && !weatherError)) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100">
                <div className="flex flex-col items-center gap-4">
                    <span className="material-symbols-outlined text-4xl text-primary animate-spin">refresh</span>
                    <p className="font-bold">{locationName === 'Locating...' ? 'Locating...' : 'Loading Weather Data...'}</p>
                </div>
            </div>
        );
    }

    if (weatherError) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100">
                <div className="flex flex-col items-center gap-4 text-red-500">
                    <span className="material-symbols-outlined text-4xl">error</span>
                    <p className="font-bold">{weatherError}</p>
                </div>
            </div>
        );
    }

    const { current, daily, hourly } = weatherData;

    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }) + ' | ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const formatDay = (dateStr, i) => {
        if (i === 0) return "Today";
        const d = new Date(dateStr + "T00:00:00");
        return d.toLocaleDateString('en-US', { weekday: 'short' });
    };

    const formatTime = (isoString) => {
        const d = new Date(isoString);
        return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    };

    const currentInfo = getWeatherInfo(current.weather_code, current.is_day);

    // Get next 24 hours for hourly forecast
    const currentTime = new Date();
    const currentHourIndex = hourly.time.findIndex(t => new Date(t) > currentTime);
    const startIndex = currentHourIndex > 0 ? currentHourIndex - 1 : 0;
    const nextHours = [];
    for (let i = 0; i < 24; i++) {
        if (hourly.time[startIndex + i]) {
            nextHours.push({
                time: hourly.time[startIndex + i],
                temp: hourly.temperature_2m[startIndex + i],
                code: hourly.weather_code[startIndex + i],
                isDay: hourly.is_day ? hourly.is_day[startIndex + i] : 1
            });
        }
    }

    return (
        <div className="relative flex min-h-screen flex-col overflow-x-hidden">
            <Header onLocationSelect={handleLocationSelect} />
            <main className="flex-1 px-4 py-8 lg:px-40">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Sidebar / Navigation - Hidden on Mobile, Visible on Desktop */}
                    <Sidebar className="hidden lg:flex lg:col-span-3 shadow-sm border border-slate-200/60 dark:border-slate-800" />

                    
                    {/* Main Dashboard Content */}
                    <div className="lg:col-span-9 space-y-8">
                        {/* Location Details Banner - shown after search selection */}
                        {showLocationBanner && selectedLocation && (
                            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 border border-slate-200/60 dark:border-slate-700/60 p-5 shadow-sm" style={{ animation: 'slideDown 0.35s ease-out' }}>
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        {/* Country flag */}
                                        <div className="flex-shrink-0 text-3xl mt-0.5">
                                            {selectedLocation.country_code ? getCountryFlag(selectedLocation.country_code) : '📍'}
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 truncate">
                                                {selectedLocation.name}
                                                {selectedLocation.admin1 && <span className="font-medium text-slate-500">, {selectedLocation.admin1}</span>}
                                            </h3>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{selectedLocation.country}</p>
                                            {/* Detail chips */}
                                            <div className="flex flex-wrap gap-2 mt-3">
                                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                                                    <span className="material-symbols-outlined text-[13px] text-primary">my_location</span>
                                                    {selectedLocation.latitude?.toFixed(3)}°, {selectedLocation.longitude?.toFixed(3)}°
                                                </span>
                                                {selectedLocation.elevation !== null && selectedLocation.elevation !== undefined && (
                                                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                                                        <span className="material-symbols-outlined text-[13px] text-green-500">terrain</span>
                                                        {Math.round(selectedLocation.elevation)}m elev.
                                                    </span>
                                                )}
                                                {selectedLocation.timezone && (
                                                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                                                        <span className="material-symbols-outlined text-[13px] text-orange-500">schedule</span>
                                                        {selectedLocation.timezone}
                                                    </span>
                                                )}
                                                {selectedLocation.population && (
                                                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                                                        <span className="material-symbols-outlined text-[13px] text-purple-500">group</span>
                                                        {formatPopulation(selectedLocation.population)} pop.
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 flex-shrink-0">
                                        <SaveBookmarkButton location={selectedLocation} />
                                        <button
                                            onClick={() => setShowLocationBanner(false)}
                                            className="p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-700/60 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                                            title="Dismiss"
                                        >
                                            <span className="material-symbols-outlined text-lg">close</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Main Weather Section */}
                        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-blue-400 p-8 lg:p-12 text-white shadow-2xl">
                            {/* Abstract Background Decoration */}
                            <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
                            <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-64 h-64 bg-blue-300/20 rounded-full blur-2xl"></div>
                            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="material-symbols-outlined">location_on</span>
                                        <h1 className="text-3xl font-extrabold tracking-tight">{locationName}</h1>
                                    </div>
                                    <p className="text-blue-50 opacity-90 text-lg font-medium">{formatDate(current.time)}</p>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <div className="text-7xl lg:text-8xl font-black tracking-tighter">{Math.round(current.temperature_2m)}°C</div>
                                        <p className="text-xl font-semibold opacity-90 mt-1">{currentInfo.label} • H:{Math.round(daily.temperature_2m_max[0])}° L:{Math.round(daily.temperature_2m_min[0])}°</p>
                                    </div>
                                    <span className="material-symbols-outlined text-8xl lg:text-9xl drop-shadow-xl" style={{ fontVariationSettings: "'FILL' 1" }}>{currentInfo.icon}</span>
                                </div>
                            </div>
                        </section>
                        {/* Middle Section: 24-Hour Forecast — Premium Redesign */}
                        <section className="bg-white dark:bg-slate-900/80 rounded-3xl border border-slate-200/60 dark:border-slate-800 shadow-sm overflow-hidden">
                            {/* Section Header */}
                            <div className="flex items-center justify-between px-6 pt-6 pb-2">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-primary/10 rounded-xl">
                                        <span className="material-symbols-outlined text-primary text-lg">schedule</span>
                                    </div>
                                    <div>
                                        <h3 className="text-base font-extrabold tracking-tight text-slate-800 dark:text-slate-100">Hourly Forecast</h3>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Next 24 hours</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-primary"></span>
                                        <span className="text-[10px] font-bold text-slate-400">Temp</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-blue-300"></span>
                                        <span className="text-[10px] font-bold text-slate-400">Rain</span>
                                    </div>
                                </div>
                            </div>

                            {/* Temperature Sparkline SVG */}
                            {(() => {
                                const temps = nextHours.map(h => h.temp);
                                const minT = Math.min(...temps);
                                const maxT = Math.max(...temps);
                                const range = maxT - minT || 1;
                                const svgW = nextHours.length * 90;
                                const svgH = 60;
                                const padY = 8;

                                const points = temps.map((t, i) => {
                                    const x = i * 90 + 45;
                                    const y = padY + (1 - (t - minT) / range) * (svgH - padY * 2);
                                    return `${x},${y}`;
                                });

                                const areaPoints = [...points, `${(temps.length - 1) * 90 + 45},${svgH}`, `45,${svgH}`];

                                return (
                                    <div className="px-6 overflow-x-auto custom-scrollbar" style={{ scrollbarWidth: 'thin' }}>
                                        <div style={{ minWidth: `${svgW}px` }}>
                                            <svg width={svgW} height={svgH} className="block">
                                                <defs>
                                                    <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="0%" stopColor="#2b8cee" stopOpacity="0.2" />
                                                        <stop offset="100%" stopColor="#2b8cee" stopOpacity="0" />
                                                    </linearGradient>
                                                </defs>
                                                <polygon points={areaPoints.join(' ')} fill="url(#tempGrad)" />
                                                <polyline points={points.join(' ')} fill="none" stroke="#2b8cee" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                                {temps.map((t, i) => {
                                                    const x = i * 90 + 45;
                                                    const y = padY + (1 - (t - minT) / range) * (svgH - padY * 2);
                                                    return (
                                                        <circle key={i} cx={x} cy={y} r={i === 0 ? 5 : 3} fill={i === 0 ? '#2b8cee' : '#fff'} stroke="#2b8cee" strokeWidth="2" />
                                                    );
                                                })}
                                            </svg>
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* Hourly Cards Scroll */}
                            <div className="flex overflow-x-auto pb-5 px-6 pt-1 custom-scrollbar gap-0">
                                {nextHours.map((hour, idx) => {
                                    const info = getWeatherInfo(hour.code, hour.isDay);
                                    const isCurrent = idx === 0;
                                    const hasRain = hour.code >= 51 && hour.code <= 82;

                                    return (
                                        <div key={idx} className="flex flex-col items-center flex-shrink-0" style={{ width: '90px' }}>
                                            {/* Time */}
                                            <span className={`text-[11px] font-bold mb-1 ${isCurrent ? 'text-primary' : 'text-slate-400'}`}>
                                                {isCurrent ? 'Now' : formatTime(hour.time)}
                                            </span>

                                            {/* Weather Icon Card */}
                                            <div className={`relative flex flex-col items-center justify-center w-16 py-3 rounded-2xl transition-all duration-300 ${
                                                isCurrent
                                                    ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-105'
                                                    : 'bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800'
                                            }`}>
                                                <span
                                                    className={`material-symbols-outlined text-2xl ${isCurrent ? 'text-white' : info.color}`}
                                                    style={{ fontVariationSettings: "'FILL' 1" }}
                                                >
                                                    {info.icon}
                                                </span>
                                                <span className={`text-sm font-black mt-1 ${isCurrent ? 'text-white' : 'text-slate-800 dark:text-slate-100'}`}>
                                                    {Math.round(hour.temp)}°
                                                </span>

                                                {/* Rain indicator dot */}
                                                {hasRain && (
                                                    <div className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${isCurrent ? 'bg-white' : 'bg-blue-400'}`}></div>
                                                )}
                                            </div>

                                            {/* Precipitation mini bar */}
                                            <div className="mt-2 w-8 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-blue-300 rounded-full transition-all"
                                                    style={{ width: hasRain ? '100%' : '0%' }}
                                                ></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                        {/* Bottom Section: 7-Day Forecast & Metrics */}
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                            {/* 7-Day Forecast */}
                            <section className="bg-white dark:bg-background-dark/50 rounded-3xl p-6 border border-primary/5 shadow-sm">
                                <h3 className="text-lg font-bold tracking-tight mb-6">7-Day Forecast</h3>
                                <div className="space-y-4">
                                    {daily.time.slice(0, 7).map((dayTime, idx) => {
                                        const info = getWeatherInfo(daily.weather_code[idx]);
                                        return (
                                            <div key={idx} className={`flex items-center justify-between py-2 ${idx < 6 ? 'border-b border-primary/5' : ''}`}>
                                                <span className="w-12 font-semibold">{formatDay(dayTime, idx)}</span>
                                                <div className="flex items-center gap-2 w-28 text-left">
                                                    <span className={`material-symbols-outlined ${info.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{info.icon}</span>
                                                    <span className="text-xs text-slate-500 font-medium">{info.label}</span>
                                                </div>
                                                <div className="flex items-center gap-4 w-20 justify-end">
                                                    <span className="font-bold">{Math.round(daily.temperature_2m_max[idx])}°</span>
                                                    <span className="text-slate-400 font-medium">{Math.round(daily.temperature_2m_min[idx])}°</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                            {/* Detailed Metrics Grid */}
                            <section className="grid grid-cols-2 gap-4">
                                <div className="bg-white dark:bg-background-dark/50 rounded-3xl p-6 border border-primary/5 shadow-sm">
                                    <div className="flex items-center gap-3 text-slate-400 mb-4">
                                        <span className="material-symbols-outlined">humidity_percentage</span>
                                        <span className="text-xs font-bold uppercase tracking-widest">Humidity</span>
                                    </div>
                                    <div className="text-3xl font-black">{current.relative_humidity_2m}%</div>
                                    <p className="text-xs font-medium text-slate-500 mt-1">Current humidity</p>
                                </div>
                                <div className="bg-white dark:bg-background-dark/50 rounded-3xl p-6 border border-primary/5 shadow-sm">
                                    <div className="flex items-center gap-3 text-slate-400 mb-4">
                                        <span className="material-symbols-outlined">wb_sunny</span>
                                        <span className="text-xs font-bold uppercase tracking-widest">UV Index</span>
                                    </div>
                                    <div className="text-3xl font-black">{daily.uv_index_max[0]}</div>
                                    <p className="text-xs font-medium text-slate-500 mt-1">Today's max UV</p>
                                </div>
                                <div className="bg-white dark:bg-background-dark/50 rounded-3xl p-6 border border-primary/5 shadow-sm">
                                    <div className="flex items-center gap-3 text-slate-400 mb-4">
                                        <span className="material-symbols-outlined">air</span>
                                        <span className="text-xs font-bold uppercase tracking-widest">Wind Speed</span>
                                    </div>
                                    <div className="text-3xl font-black">{Math.round(current.wind_speed_10m)} <span className="text-sm font-medium text-slate-500">km/h</span></div>
                                    <p className="text-xs font-medium text-slate-500 mt-1">Current wind speed</p>
                                </div>
                                <div className="bg-white dark:bg-background-dark/50 rounded-3xl p-6 border border-primary/5 shadow-sm">
                                    <div className="flex items-center gap-3 text-slate-400 mb-4">
                                        <span className="material-symbols-outlined">water_drop</span>
                                        <span className="text-xs font-bold uppercase tracking-widest">Precip.</span>
                                    </div>
                                    <div className="text-3xl font-black">{current.precipitation} <span className="text-sm font-medium text-slate-500">mm</span></div>
                                    <p className="text-xs font-medium text-slate-500 mt-1">Rain / Showers</p>
                                </div>
                                <div className="bg-white dark:bg-background-dark/50 rounded-3xl p-6 border border-primary/5 shadow-sm col-span-2">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3 text-slate-400">
                                            <span className="material-symbols-outlined">wb_twilight</span>
                                            <span className="text-xs font-bold uppercase tracking-widest">Sunrise &amp; Sunset</span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center px-4">
                                        <div className="flex items-center gap-4">
                                            <span className="material-symbols-outlined text-yellow-500 text-3xl">light_mode</span>
                                            <div>
                                                <p className="text-xs text-slate-400 font-bold">SUNRISE</p>
                                                <p className="text-xl font-bold">{formatTime(daily.sunrise[0])}</p>
                                            </div>
                                        </div>
                                        <div className="h-10 w-px bg-primary/10"></div>
                                        <div className="flex items-center gap-4">
                                            <span className="material-symbols-outlined text-orange-400 text-3xl">nights_stay</span>
                                            <div>
                                                <p className="text-xs text-slate-400 font-bold">SUNSET</p>
                                                <p className="text-xl font-bold">{formatTime(daily.sunset[0])}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>
                        {/* Air Quality Index Section - Live Data */}
                        {airQualityData && airQualityData.current && (() => {
                            const currentAqi = airQualityData.current.us_aqi;
                            let aqiStatus = "GOOD";
                            let aqiColor = "green";
                            let aqiMessage = "Air quality is satisfactory, and air pollution poses little or no risk.";

                            if (currentAqi > 50 && currentAqi <= 100) {
                                aqiStatus = "MODERATE";
                                aqiColor = "yellow";
                                aqiMessage = "Air quality is acceptable. However, there may be a risk for some people.";
                            } else if (currentAqi > 100 && currentAqi <= 150) {
                                aqiStatus = "UNHEALTHY (SENSITIVE)";
                                aqiColor = "orange";
                                aqiMessage = "Members of sensitive groups may experience health effects.";
                            } else if (currentAqi > 150 && currentAqi <= 200) {
                                aqiStatus = "UNHEALTHY";
                                aqiColor = "red";
                                aqiMessage = "Some members of the general public may experience health effects.";
                            } else if (currentAqi > 200) {
                                aqiStatus = "HAZARDOUS";
                                aqiColor = "purple";
                                aqiMessage = "Health alert: The risk of health effects is increased for everyone.";
                            }

                            return (
                                <section className="bg-white dark:bg-background-dark/50 rounded-3xl p-6 border border-primary/5 shadow-sm">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-lg font-bold tracking-tight">Air Quality Index</h3>
                                            <span className="text-sm font-black text-slate-400">({Math.round(currentAqi)} US AQI)</span>
                                        </div>
                                        <span className={`px-3 py-1 bg-${aqiColor}-100 dark:bg-${aqiColor}-900/30 text-${aqiColor}-600 dark:text-${aqiColor}-400 text-xs font-bold rounded-full w-max`}>{aqiStatus}</span>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                                        <div className="text-center">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">PM2.5</p>
                                            <p className="text-lg font-bold">{airQualityData.current.pm2_5}</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">PM10</p>
                                            <p className="text-lg font-bold">{airQualityData.current.pm10}</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">SO2</p>
                                            <p className="text-lg font-bold">{airQualityData.current.sulphur_dioxide}</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">CO</p>
                                            <p className="text-lg font-bold">{airQualityData.current.carbon_monoxide}</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">O3</p>
                                            <p className="text-lg font-bold">{airQualityData.current.ozone}</p>
                                        </div>
                                    </div>
                                    <div className="mt-8 relative h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div className={`absolute left-0 top-0 h-full bg-${aqiColor}-500`} style={{ width: `${Math.min((currentAqi / 300) * 100, 100)}%` }}></div>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-4 text-center">{aqiMessage}</p>
                                </section>
                            );
                        })()}

                        {/* Saved Locations Widget */}
                        <SavedLocationsWidget onSelectLocation={handleLocationSelect} />
                    </div>
                </div>
            </main>
            {/* Footer */}
            <footer className="px-6 py-8 lg:px-40 text-center border-t border-primary/5">
                <p className="text-sm text-slate-400">© 2024 WeatherNow Dashboard. All weather data provided by Open-Meteo API.</p>
            </footer>
        </div>
    );
};

export default Weather;
