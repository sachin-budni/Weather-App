import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import HeaderSearch from './HeaderSearch';
import axios from 'axios';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar
} from 'recharts';

// WMO Weather code mapper
const getWeatherDetails = (code) => {
    if (code === null || code === undefined) return { icon: "remove", label: "No Data" };
    if (code === 0) return { icon: "sunny", label: "Clear" };
    if (code === 1 || code === 2) return { icon: "partly_cloudy_day", label: "Partly Cloudy" };
    if (code === 3) return { icon: "cloud", label: "Overcast" };
    if (code >= 45 && code <= 48) return { icon: "foggy", label: "Fog" };
    if (code >= 51 && code <= 67) return { icon: "rainy", label: "Rain" };
    if (code >= 71 && code <= 77) return { icon: "ac_unit", label: "Snow" };
    if (code >= 80 && code <= 82) return { icon: "rainy", label: "Showers" };
    if (code >= 95 && code <= 99) return { icon: "thunderstorm", label: "Thunderstorm" };
    return { icon: "cloud", label: "Unknown" };
};

const History = () => {
    const [viewMode, setViewMode] = useState('daily'); // 'daily', 'monthly', 'yearly'
    const [targetDate, setTargetDate] = useState(() => {
        const d = new Date();
        // Default to previous month if today is early in the month to ensure robust data fill
        if (d.getDate() < 10) d.setMonth(d.getMonth() - 1);
        return d;
    });

    const [coords, setCoords] = useState({ lat: 37.7749, lon: -122.4194 });
    const [locationName, setLocationName] = useState("San Francisco, CA");

    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    const handleSelectLocation = (result) => {
        setCoords({ lat: result.latitude, lon: result.longitude });
        const admin = result.admin1 || result.country || "";
        setLocationName(`${result.name}${admin ? `, ${admin}` : ''}`);
    };

    // Initial Geolocation
    useEffect(() => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                async (pos) => {
                    const lat = pos.coords.latitude;
                    const lon = pos.coords.longitude;
                    setCoords({ lat, lon });
                    try {
                        const geoRes = await axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
                        const city = geoRes.data.city || geoRes.data.locality || "Unknown";
                        const admin = geoRes.data.principalSubdivision || geoRes.data.countryCode || "";
                        setLocationName(`${city}, ${admin}`);
                    } catch (e) { }
                },
                () => console.warn("Location denied, using SF default.")
            );
        }
    }, []);

    // Perform API Fetch whenever active mode, date, or coords change
    useEffect(() => {
        const fetchHistory = async () => {
            setLoading(true);
            try {
                const year = targetDate.getFullYear();
                const month = targetDate.getMonth();
                let start_date, end_date;

                if (viewMode === 'daily') {
                    const lastDay = new Date(year, month + 1, 0).getDate();
                    start_date = `${year}-${String(month + 1).padStart(2, '0')}-01`;
                    end_date = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
                } else if (viewMode === 'monthly') {
                    start_date = `${year}-01-01`;
                    end_date = `${year}-12-31`;
                } else if (viewMode === 'yearly') {
                    start_date = `${year - 9}-01-01`;
                    end_date = `${year}-12-31`;
                }

                const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${coords.lat}&longitude=${coords.lon}&start_date=${start_date}&end_date=${end_date}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto`;
                const res = await axios.get(url);
                const daily = res.data.daily;

                let processed = [];

                if (!daily || !daily.time) {
                    setData([]);
                    setLoading(false);
                    return;
                }

                if (viewMode === 'daily') {
                    processed = daily.time.map((t, i) => {
                        const hasData = daily.temperature_2m_max[i] !== null;
                        return {
                            date: t,
                            displayDate: new Date(t).toLocaleDateString('en-US', { disable31: false, month: 'short', day: 'numeric', timeZone: 'UTC' }),
                            tempMax: hasData ? daily.temperature_2m_max[i] : null,
                            tempMin: hasData ? daily.temperature_2m_min[i] : null,
                            avgTemp: hasData ? (daily.temperature_2m_max[i] + daily.temperature_2m_min[i]) / 2 : null,
                            precip: hasData ? daily.precipitation_sum[i] : 0,
                            wind: hasData ? daily.wind_speed_10m_max[i] : null,
                            code: hasData ? daily.weather_code[i] : null
                        };
                    });
                }
                else if (viewMode === 'monthly') {
                    const groups = {};
                    daily.time.forEach((t, i) => {
                        const monthKey = t.substring(0, 7); // YYYY-MM
                        if (!groups[monthKey]) {
                            const d = new Date(t);
                            groups[monthKey] = {
                                count: 0, tempMaxSum: 0, tempMinSum: 0, precipSum: 0, windMax: 0,
                                monthStr: d.toLocaleDateString('en-US', { disable31: false, month: 'short', timeZone: 'UTC' }),
                                date: monthKey
                            };
                        }
                        const g = groups[monthKey];
                        if (daily.temperature_2m_max[i] !== null) {
                            g.count++;
                            g.tempMaxSum += daily.temperature_2m_max[i];
                            g.tempMinSum += daily.temperature_2m_min[i];
                            g.precipSum += daily.precipitation_sum[i] || 0;
                            g.windMax = Math.max(g.windMax, daily.wind_speed_10m_max[i] || 0);
                        }
                    });
                    processed = Object.values(groups).map(g => ({
                        date: g.date,
                        displayDate: g.monthStr,
                        tempMax: g.count ? Number((g.tempMaxSum / g.count).toFixed(1)) : null,
                        tempMin: g.count ? Number((g.tempMinSum / g.count).toFixed(1)) : null,
                        avgTemp: g.count ? Number((((g.tempMaxSum + g.tempMinSum) / 2) / g.count).toFixed(1)) : null,
                        precip: g.count ? Number(g.precipSum.toFixed(1)) : 0,
                        wind: g.count ? Number(g.windMax.toFixed(1)) : null,
                        code: null // Hard to aggregate weather code across a month meaningfully
                    }));
                }
                else if (viewMode === 'yearly') {
                    const groups = {};
                    daily.time.forEach((t, i) => {
                        const yearKey = t.substring(0, 4); // YYYY
                        if (!groups[yearKey]) {
                            groups[yearKey] = {
                                count: 0, tempMaxSum: 0, tempMinSum: 0, precipSum: 0, windMax: 0,
                                date: yearKey,
                                displayDate: yearKey
                            };
                        }
                        const g = groups[yearKey];
                        if (daily.temperature_2m_max[i] !== null) {
                            g.count++;
                            g.tempMaxSum += daily.temperature_2m_max[i];
                            g.tempMinSum += daily.temperature_2m_min[i];
                            g.precipSum += daily.precipitation_sum[i] || 0;
                            g.windMax = Math.max(g.windMax, daily.wind_speed_10m_max[i] || 0);
                        }
                    });
                    processed = Object.values(groups).map(g => ({
                        date: g.date,
                        displayDate: g.displayDate,
                        tempMax: g.count ? Number((g.tempMaxSum / g.count).toFixed(1)) : null,
                        tempMin: g.count ? Number((g.tempMinSum / g.count).toFixed(1)) : null,
                        avgTemp: g.count ? Number((((g.tempMaxSum + g.tempMinSum) / 2) / g.count).toFixed(1)) : null,
                        precip: g.count ? Number(g.precipSum.toFixed(1)) : 0,
                        wind: g.count ? Number(g.windMax.toFixed(1)) : null,
                        code: null
                    }));
                }

                setData(processed);
            } catch (err) {
                console.error("Failed to load history data", err);
            }
            setLoading(false);
        };

        fetchHistory();
    }, [viewMode, targetDate, coords]);

    const handlePrev = () => {
        const newDate = new Date(targetDate);
        if (viewMode === 'daily') newDate.setMonth(newDate.getMonth() - 1);
        else if (viewMode === 'monthly') newDate.setFullYear(newDate.getFullYear() - 1);
        else if (viewMode === 'yearly') newDate.setFullYear(newDate.getFullYear() - 10);
        setTargetDate(newDate);
    };

    const handleNext = () => {
        const newDate = new Date(targetDate);
        if (viewMode === 'daily') newDate.setMonth(newDate.getMonth() + 1);
        else if (viewMode === 'monthly') newDate.setFullYear(newDate.getFullYear() + 1);
        else if (viewMode === 'yearly') newDate.setFullYear(newDate.getFullYear() + 10);
        setTargetDate(newDate);
    };

    const getDateTitle = () => {
        if (viewMode === 'daily') return targetDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        if (viewMode === 'monthly') return targetDate.getFullYear().toString();
        if (viewMode === 'yearly') return `${targetDate.getFullYear() - 9} - ${targetDate.getFullYear()}`;
    };

    const toggleViewMode = (mode) => {
        setViewMode(mode);
    };

    // Calculate Global Stats
    const validData = data.filter(d => d.avgTemp !== null);
    const avgGlobalTemp = validData.length ? (validData.reduce((a, b) => a + b.avgTemp, 0) / validData.length).toFixed(1) : '--';
    const totalGlobalRain = validData.length ? validData.reduce((a, b) => a + (b.precip || 0), 0).toFixed(1) : '--';
    const maxGlobalWind = validData.length ? Math.max(...validData.map(d => d.wind || 0)).toFixed(1) : '--';

    const renderGrid = () => {
        if (viewMode === 'daily') {
            const year = targetDate.getFullYear();
            const month = targetDate.getMonth();
            const firstDay = new Date(year, month, 1).getDay();
            const daysInMonth = new Date(year, month + 1, 0).getDate();

            const blanks = Array(firstDay).fill(null);
            const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

            return (
                <div className="grid grid-cols-7 gap-1 mt-2">
                    {blanks.map((_, i) => <div key={`blank-${i}`} className="h-8"></div>)}
                    {days.map(d => {
                        const dateCode = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                        const dayData = data.find(item => item.date === dateCode);
                        const hasRain = dayData && dayData.precip > 0;
                        const isHot = dayData && dayData.avgTemp > 25; // >25C
                        const isCold = dayData && dayData.avgTemp < 5; // <5C

                        let baseColor = "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300";
                        if (hasRain) baseColor = "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300";
                        if (isHot) baseColor = "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300";
                        if (isCold) baseColor = "bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300";

                        return (
                            <button
                                key={d}
                                title={dayData ? `Avg: ${dayData.avgTemp}°C | Rain: ${dayData.precip}mm` : 'No Data'}
                                className={`h-8 flex items-center justify-center text-xs font-bold rounded-lg transition-colors ${baseColor}`}
                            >
                                {d}
                            </button>
                        );
                    })}
                </div>
            );
        } else if (viewMode === 'monthly') {
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            return (
                <div className="grid grid-cols-3 gap-2 mt-4">
                    {months.map(m => (
                        <button key={m} className="py-3 text-sm font-bold bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-800 transition">
                            {m}
                        </button>
                    ))}
                </div>
            );
        } else {
            const startY = targetDate.getFullYear() - 9;
            const years = Array.from({ length: 10 }, (_, i) => startY + i);
            return (
                <div className="grid grid-cols-2 gap-2 mt-4">
                    {years.map(y => (
                        <button key={y} className="py-3 text-sm font-bold bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-800 transition">
                            {y}
                        </button>
                    ))}
                </div>
            );
        }
    };

    return (
        <div className="flex h-screen w-full flex-col">
            {/* Top Navigation Bar */}
            <header className="flex items-center justify-between border-b border-primary/10 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md px-6 py-4 sticky top-0 z-50 lg:px-40">
                <div className="flex items-center gap-2 text-primary">
                    <span className="material-symbols-outlined text-3xl font-bold">filter_drama</span>
                    <h2 className="text-slate-900 dark:text-slate-100 text-xl font-bold tracking-tight">WeatherNow</h2>
                </div>
                <div className="flex flex-1 justify-end gap-4">
                    <HeaderSearch onLocationSelect={handleSelectLocation} />
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 px-4 py-8 lg:px-40 overflow-y-auto">
                {/* Sidebar */}
                <Sidebar className="hidden lg:flex lg:col-span-3 shadow-sm border border-slate-200/60 dark:border-slate-800" variant="history" />

                {/* Main Dashboard Content */}
                <main className="lg:col-span-9 space-y-8 pb-12">
                    {/* Title & Controls */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                        <div className="space-y-2 flex-1 max-w-sm">
                            <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100">Historical Weather Data</h2>
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-xl text-primary">location_on</span>
                                <HeaderSearch
                                    onLocationSelect={handleSelectLocation}
                                    className="relative w-full z-40"
                                    placeholder={`Change location (${locationName})...`}
                                />
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-1 shadow-sm">
                                <button onClick={() => toggleViewMode('daily')} className={`px-4 py-1.5 text-xs font-bold rounded-md transition ${viewMode === 'daily' ? 'bg-primary text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>Daily</button>
                                <button onClick={() => toggleViewMode('monthly')} className={`px-4 py-1.5 text-xs font-bold rounded-md transition ${viewMode === 'monthly' ? 'bg-primary text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>Monthly</button>
                                <button onClick={() => toggleViewMode('yearly')} className={`px-4 py-1.5 text-xs font-bold rounded-md transition ${viewMode === 'yearly' ? 'bg-primary text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>Yearly</button>
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex justify-center items-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                        </div>
                    ) : (
                        <>
                            {/* Main Layout Grid */}
                            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                                {/* Left: Calendar & Overview */}
                                <div className="xl:col-span-1 space-y-6">
                                    {/* Date Selector Card */}
                                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                                        <div className="flex items-center justify-between mb-6">
                                            <button onClick={handlePrev} className="size-8 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition">
                                                <span className="material-symbols-outlined">chevron_left</span>
                                            </button>
                                            <h3 className="font-bold text-slate-900 dark:text-slate-100 text-center">{getDateTitle()}</h3>
                                            <button onClick={handleNext} className="size-8 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 transition">
                                                <span className="material-symbols-outlined">chevron_right</span>
                                            </button>
                                        </div>

                                        {viewMode === 'daily' && (
                                            <div className="grid grid-cols-7 text-center mb-2">
                                                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                                                    <div key={day} className="text-[10px] font-bold text-slate-400 uppercase">{day}</div>
                                                ))}
                                            </div>
                                        )}

                                        {renderGrid()}

                                        {viewMode === 'daily' && (
                                            <div className="mt-6 flex flex-wrap gap-3 justify-center text-[10px] font-bold text-slate-400">
                                                <div className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-orange-100 text-orange-700"></span> Hot</div>
                                                <div className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-cyan-100 text-cyan-700"></span> Cold</div>
                                                <div className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-blue-100 text-blue-700"></span> Rain</div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Right: Charts & Stats */}
                                <div className="xl:col-span-2 space-y-6">
                                    {/* Stats Overview Cards */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                                            <div className="absolute right-[-10px] top-[-10px] opacity-5">
                                                <span className="material-symbols-outlined text-[100px]">thermostat</span>
                                            </div>
                                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Period Avg Temp</p>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{avgGlobalTemp}°C</span>
                                            </div>
                                        </div>
                                        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                                            <div className="absolute right-[-10px] top-[-10px] opacity-5">
                                                <span className="material-symbols-outlined text-[100px]">water_drop</span>
                                            </div>
                                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Total Rainfall</p>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{totalGlobalRain} mm</span>
                                            </div>
                                        </div>
                                        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                                            <div className="absolute right-[-10px] top-[-10px] opacity-5">
                                                <span className="material-symbols-outlined text-[100px]">air</span>
                                            </div>
                                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Max Wind Gust</p>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{maxGlobalWind} km/h</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Temperature Chart */}
                                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="font-bold text-slate-900 dark:text-slate-100">Temperature Bounds Trend (°C)</h3>
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="size-2 bg-red-500 rounded-full"></span>
                                                    <span className="text-[10px] font-bold text-slate-500 uppercase">High</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="size-2 bg-blue-500 rounded-full"></span>
                                                    <span className="text-[10px] font-bold text-slate-500 uppercase">Low</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="h-64 w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <LineChart data={validData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                                                    <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={10} />
                                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dx={-10} domain={['auto', 'auto']} />
                                                    <Tooltip
                                                        contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: 'none', color: '#f8fafc', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                                                    />
                                                    <Line type="monotone" dataKey="tempMax" stroke="#ef4444" strokeWidth={3} dot={false} activeDot={{ r: 6 }} name="High °C" />
                                                    <Line type="monotone" dataKey="tempMin" stroke="#3b82f6" strokeWidth={3} dot={false} activeDot={{ r: 6 }} name="Low °C" />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>

                                    {/* Precipitation Chart */}
                                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                                        <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-6">Precipitation Accumulation (mm)</h3>
                                        <div className="h-40 w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={validData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                                                    <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dy={10} />
                                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} dx={-10} />
                                                    <Tooltip
                                                        cursor={{ fill: 'rgba(51, 65, 85, 0.1)' }}
                                                        contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: 'none', color: '#f8fafc' }}
                                                    />
                                                    <Bar dataKey="precip" fill="#2b8cee" radius={[4, 4, 0, 0]} name="Rain (mm)" />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Detailed Records Table */}
                            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden mt-8">
                                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
                                    <h3 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                        <span className="material-symbols-outlined text-primary">list_alt</span>
                                        Detailed Records
                                    </h3>
                                    <span className="text-xs font-bold text-slate-400 bg-white dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700">
                                        {validData.length} records found
                                    </span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left max-h-[500px] overflow-y-auto block relative">
                                        <thead className="bg-slate-50 dark:bg-slate-800/50 sticky top-0 z-10 w-full table table-fixed">
                                            <tr>
                                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase w-1/4">Date / Period</th>
                                                {viewMode === 'daily' && <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase w-1/4">Condition</th>}
                                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase w-1/4">High / Low</th>
                                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase w-1/4">Rainfall</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 w-full table table-fixed">
                                            {validData.map((row, idx) => {
                                                const weather = getWeatherDetails(row.code);
                                                return (
                                                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                                        <td className="px-6 py-4 text-sm font-bold text-slate-700 dark:text-slate-300 w-1/4">{row.displayDate}</td>

                                                        {viewMode === 'daily' && (
                                                            <td className="px-6 py-4 w-1/4">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="material-symbols-outlined text-primary text-xl">{weather.icon}</span>
                                                                    <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{weather.label}</span>
                                                                </div>
                                                            </td>
                                                        )}

                                                        <td className="px-6 py-4 text-sm font-medium w-1/4">
                                                            <span className="text-red-500">{row.tempMax}°C</span>
                                                            <span className="text-slate-400 mx-1">/</span>
                                                            <span className="text-blue-500">{row.tempMin}°C</span>
                                                        </td>
                                                        <td className="px-6 py-4 text-sm font-medium text-slate-600 dark:text-slate-400 w-1/4">
                                                            {row.precip} mm
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}
                </main>
            </div>
        </div>
    );
};

export default History;
