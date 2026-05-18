import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import axios from 'axios';

const getAlertSeverity = (code) => {
    if (code === 0) return { level: 'none', label: 'Clear', color: 'green', icon: 'check_circle' };
    if (code >= 1 && code <= 3) return { level: 'info', label: 'Cloudy', color: 'slate', icon: 'cloud' };
    if (code >= 45 && code <= 48) return { level: 'advisory', label: 'Fog Advisory', color: 'yellow', icon: 'foggy' };
    if (code >= 51 && code <= 55) return { level: 'advisory', label: 'Drizzle Advisory', color: 'blue', icon: 'grain' };
    if (code >= 56 && code <= 67) return { level: 'warning', label: 'Rain Warning', color: 'orange', icon: 'rainy' };
    if (code >= 71 && code <= 77) return { level: 'warning', label: 'Snow Warning', color: 'cyan', icon: 'ac_unit' };
    if (code >= 80 && code <= 82) return { level: 'warning', label: 'Heavy Showers', color: 'orange', icon: 'thunderstorm' };
    if (code >= 95 && code <= 99) return { level: 'danger', label: 'Severe Storm', color: 'red', icon: 'thunderstorm' };
    return { level: 'info', label: 'Unknown', color: 'slate', icon: 'help' };
};

const Alerts = () => {
    const [coords, setCoords] = useState({ lat: 37.7749, lon: -122.4194 });
    const [locationName, setLocationName] = useState("Locating...");
    const [alerts, setAlerts] = useState([]);
    const [currentWeather, setCurrentWeather] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
                    fetchLocationName(pos.coords.latitude, pos.coords.longitude);
                },
                () => {
                    setLocationName("San Francisco, US (Default)");
                }
            );
        }
    }, []);

    const fetchLocationName = async (lat, lon) => {
        try {
            const res = await axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
            const city = res.data.city || res.data.locality || "Unknown";
            const country = res.data.countryCode || "";
            setLocationName(country ? `${city}, ${country}` : city);
        } catch { setLocationName("Current Location"); }
    };

    useEffect(() => {
        const fetchAlerts = async () => {
            setLoading(true);
            try {
                const res = await axios.get(
                    `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,weather_code,wind_speed_10m,precipitation&hourly=weather_code,temperature_2m,precipitation,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,uv_index_max&timezone=auto`
                );

                setCurrentWeather(res.data.current);

                // Build alerts from forecast data
                const generatedAlerts = [];
                const daily = res.data.daily;
                const hourly = res.data.hourly;

                // Check daily forecast for severe weather
                if (daily) {
                    daily.time.forEach((date, i) => {
                        const code = daily.weather_code[i];
                        const severity = getAlertSeverity(code);
                        if (severity.level === 'warning' || severity.level === 'danger') {
                            generatedAlerts.push({
                                id: `daily-${i}`,
                                type: 'daily',
                                date,
                                severity,
                                tempMax: daily.temperature_2m_max[i],
                                tempMin: daily.temperature_2m_min[i],
                                precip: daily.precipitation_sum[i],
                                wind: daily.wind_speed_10m_max[i],
                                uv: daily.uv_index_max[i],
                            });
                        }
                    });
                }

                // Check next 24 hours for imminent alerts
                if (hourly) {
                    const now = new Date();
                    const next24 = hourly.time.filter(t => {
                        const d = new Date(t);
                        return d > now && d < new Date(now.getTime() + 24 * 60 * 60 * 1000);
                    });

                    next24.forEach((time) => {
                        const idx = hourly.time.indexOf(time);
                        const code = hourly.weather_code[idx];
                        const severity = getAlertSeverity(code);
                        if (severity.level === 'danger') {
                            generatedAlerts.push({
                                id: `hourly-${idx}`,
                                type: 'hourly',
                                date: time,
                                severity,
                                temp: hourly.temperature_2m[idx],
                                precip: hourly.precipitation[idx],
                                wind: hourly.wind_speed_10m[idx],
                            });
                        }
                    });
                }

                // UV alerts
                if (daily?.uv_index_max) {
                    daily.uv_index_max.forEach((uv, i) => {
                        if (uv >= 8) {
                            generatedAlerts.push({
                                id: `uv-${i}`,
                                type: 'uv',
                                date: daily.time[i],
                                severity: {
                                    level: uv >= 11 ? 'danger' : 'warning',
                                    label: uv >= 11 ? 'Extreme UV' : 'Very High UV',
                                    color: uv >= 11 ? 'red' : 'orange',
                                    icon: 'wb_sunny',
                                },
                                uv,
                            });
                        }
                    });
                }

                // High wind alerts
                if (daily?.wind_speed_10m_max) {
                    daily.wind_speed_10m_max.forEach((wind, i) => {
                        if (wind >= 50) {
                            generatedAlerts.push({
                                id: `wind-${i}`,
                                type: 'wind',
                                date: daily.time[i],
                                severity: {
                                    level: wind >= 80 ? 'danger' : 'warning',
                                    label: wind >= 80 ? 'Extreme Wind' : 'High Wind Advisory',
                                    color: wind >= 80 ? 'red' : 'orange',
                                    icon: 'air',
                                },
                                wind,
                            });
                        }
                    });
                }

                setAlerts(generatedAlerts);
            } catch (err) {
                console.error("Failed to fetch alerts:", err);
            }
            setLoading(false);
        };

        fetchAlerts();
    }, [coords]);

    const handleLocationSelect = (location) => {
        setCoords({ lat: location.latitude, lon: location.longitude });
        const admin = location.admin1 || location.country || "";
        setLocationName(`${location.name}${admin ? `, ${admin}` : ''}`);
    };

    const formatAlertDate = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    };

    const formatAlertTime = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    };

    const dangerAlerts = alerts.filter(a => a.severity.level === 'danger');
    const warningAlerts = alerts.filter(a => a.severity.level === 'warning');

    return (
        <div className="flex h-screen w-full flex-col">
            <Header onLocationSelect={handleLocationSelect} />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 px-4 py-8 lg:px-40 overflow-y-auto">
                <Sidebar className="hidden lg:flex lg:col-span-3 shadow-sm border border-slate-200/60 dark:border-slate-800" />
                <main className="lg:col-span-9 space-y-8 pb-12">
                    {/* Header */}
                    <div>
                        <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100">Weather Alerts</h2>
                        <div className="flex items-center gap-2 mt-2">
                            <span className="material-symbols-outlined text-primary">location_on</span>
                            <p className="text-slate-500 dark:text-slate-400 font-medium">{locationName}</p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex justify-center items-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                        </div>
                    ) : (
                        <>
                            {/* Current Status Card */}
                            {currentWeather && (
                                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-white shadow-xl">
                                    <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
                                    <div className="relative z-10 flex items-center justify-between">
                                        <div>
                                            <p className="text-xs font-bold uppercase tracking-widest text-emerald-100 mb-1">Current Status</p>
                                            <p className="text-2xl font-black">{getAlertSeverity(currentWeather.weather_code).label}</p>
                                            <p className="text-emerald-100 mt-1 text-sm">{Math.round(currentWeather.temperature_2m)}°C • Wind: {Math.round(currentWeather.wind_speed_10m)} km/h</p>
                                        </div>
                                        <span className="material-symbols-outlined text-5xl text-white/80" style={{ fontVariationSettings: "'FILL' 1" }}>
                                            {getAlertSeverity(currentWeather.weather_code).icon}
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Summary badges */}
                            <div className="flex flex-wrap gap-3">
                                <div className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                                    <span className="material-symbols-outlined text-red-500 text-lg">error</span>
                                    <span className="text-sm font-bold text-red-700 dark:text-red-400">{dangerAlerts.length} Severe</span>
                                </div>
                                <div className="flex items-center gap-2 px-4 py-2 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl">
                                    <span className="material-symbols-outlined text-orange-500 text-lg">warning</span>
                                    <span className="text-sm font-bold text-orange-700 dark:text-orange-400">{warningAlerts.length} Warnings</span>
                                </div>
                                {alerts.length === 0 && (
                                    <div className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                                        <span className="material-symbols-outlined text-green-500 text-lg">verified</span>
                                        <span className="text-sm font-bold text-green-700 dark:text-green-400">All Clear — No alerts</span>
                                    </div>
                                )}
                            </div>

                            {/* Alert Cards */}
                            {alerts.length > 0 ? (
                                <div className="space-y-4">
                                    {alerts.map((alert) => (
                                        <div key={alert.id} className={`bg-white dark:bg-slate-900 rounded-xl border-l-4 border border-slate-200 dark:border-slate-800 p-5 shadow-sm transition-all hover:shadow-md`}
                                            style={{ borderLeftColor: alert.severity.color === 'red' ? '#ef4444' : alert.severity.color === 'orange' ? '#f97316' : alert.severity.color === 'cyan' ? '#06b6d4' : '#94a3b8' }}
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex items-start gap-4">
                                                    <div className={`p-2.5 rounded-xl flex-shrink-0`}
                                                        style={{ backgroundColor: alert.severity.color === 'red' ? '#fef2f2' : alert.severity.color === 'orange' ? '#fff7ed' : alert.severity.color === 'cyan' ? '#ecfeff' : '#f1f5f9' }}
                                                    >
                                                        <span className="material-symbols-outlined text-xl" style={{
                                                            color: alert.severity.color === 'red' ? '#ef4444' : alert.severity.color === 'orange' ? '#f97316' : alert.severity.color === 'cyan' ? '#06b6d4' : '#64748b',
                                                            fontVariationSettings: "'FILL' 1"
                                                        }}>
                                                            {alert.severity.icon}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <h4 className="font-bold text-slate-800 dark:text-slate-100">{alert.severity.label}</h4>
                                                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full`}
                                                                style={{
                                                                    backgroundColor: alert.severity.level === 'danger' ? '#fef2f2' : '#fff7ed',
                                                                    color: alert.severity.level === 'danger' ? '#dc2626' : '#ea580c'
                                                                }}
                                                            >
                                                                {alert.severity.level}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-slate-500 mt-1">
                                                            {alert.type === 'hourly' ? `${formatAlertDate(alert.date)} at ${formatAlertTime(alert.date)}` : formatAlertDate(alert.date)}
                                                        </p>
                                                        <div className="flex flex-wrap gap-3 mt-3">
                                                            {alert.tempMax !== undefined && (
                                                                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">🌡️ {Math.round(alert.tempMax)}° / {Math.round(alert.tempMin)}°</span>
                                                            )}
                                                            {alert.temp !== undefined && (
                                                                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">🌡️ {Math.round(alert.temp)}°C</span>
                                                            )}
                                                            {alert.precip !== undefined && alert.precip > 0 && (
                                                                <span className="text-xs font-semibold text-blue-500">💧 {alert.precip}mm</span>
                                                            )}
                                                            {alert.wind !== undefined && (
                                                                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">💨 {Math.round(alert.wind)} km/h</span>
                                                            )}
                                                            {alert.uv !== undefined && (
                                                                <span className="text-xs font-semibold text-orange-500">☀️ UV {alert.uv}</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                                    <span className="material-symbols-outlined text-5xl text-green-400 mb-4" style={{ fontVariationSettings: "'FILL' 1" }}>shield</span>
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">All Clear!</h3>
                                    <p className="text-sm text-slate-500 mt-2">No weather alerts for the next 7 days in your area.</p>
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
};

export default Alerts;
