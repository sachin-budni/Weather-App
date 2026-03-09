import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from './Sidebar';
import { MapContainer, TileLayer, useMap, useMapEvents, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import HeaderSearch from './HeaderSearch';

// Component to dynamically recenter the map when location changes
function MapRecenter({ center }) {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.flyTo(center, 10, { animate: true });
        }
    }, [center, map]);
    return null;
}

// Map Click component to capture coordinates
function MapClickHandler({ onMapClick }) {
    useMapEvents({
        click(e) {
            onMapClick(e.latlng.lat, e.latlng.lng);
        }
    });
    return null;
}

const Radar = () => {
    const [position, setPosition] = useState([37.7749, -122.4194]); // Default SF
    const [locationName, setLocationName] = useState("San Francisco, US");
    const [radarTime, setRadarTime] = useState(null);
    const [timestamps, setTimestamps] = useState([]);
    const [playing, setPlaying] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [playbackSpeed, setPlaybackSpeed] = useState(600); // ms per frame
    const [isLooping, setIsLooping] = useState(true);

    const [mapDetails, setMapDetails] = useState({
        temp: null,
        humidity: null,
        wind: null,
        precip: null,
        uv: null
    });

    const updateMapDetails = async (lat, lon) => {
        try {
            const res = await axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation&daily=uv_index_max&timezone=auto`);
            const current = res.data.current;
            const daily = res.data.daily;
            setMapDetails({
                temp: current.temperature_2m,
                humidity: current.relative_humidity_2m,
                wind: current.wind_speed_10m,
                precip: current.precipitation,
                uv: daily.uv_index_max[0]
            });
        } catch (err) {
            console.error("Error fetching map details", err);
        }
    };

    const getPrecipColor = (precip) => {
        if (precip === null || precip === undefined || precip === 0) return '#2b8cee'; // Default Primary Blue (no rain)
        if (precip < 1) return '#8bf80a'; // Light Green
        if (precip < 2.5) return '#f8ff00'; // Yellow
        if (precip < 5) return '#ffc300'; // Orange-Yellow
        if (precip < 10) return '#ff5d00'; // Orange
        if (precip < 20) return '#ff0000'; // Red
        if (precip < 50) return '#ba0000'; // Dark Red
        return '#ff00ff'; // Magenta (Extreme)
    };

    const updateLocationDetails = async (lat, lon) => {
        try {
            const geoRes = await axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
            const city = geoRes.data.city || geoRes.data.locality || "Unknown Location";
            const country = geoRes.data.countryCode || "";
            setLocationName(country ? `${city}, ${country}` : city);
        } catch (err) {
            console.error("Error fetching location name", err);
            setLocationName("Current Location");
        }
    };

    // Fetch Rainviewer Map Data and get user geolocation
    useEffect(() => {
        const fetchRadarLayers = async () => {
            try {
                const res = await axios.get('https://api.rainviewer.com/public/weather-maps.json');
                if (res.data && res.data.radar && res.data.radar.past) {
                    const times = res.data.radar.past.map(item => item.time);
                    setTimestamps(times);
                    setCurrentIndex(times.length - 1);
                    setRadarTime(times[times.length - 1]);
                }
            } catch (err) {
                console.error("Failed to load Rainviewer radar:", err);
            }
        };

        fetchRadarLayers();

        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const lat = pos.coords.latitude;
                    const lon = pos.coords.longitude;
                    setPosition([lat, lon]);
                    updateLocationDetails(lat, lon);
                    updateMapDetails(lat, lon);
                },
                (err) => {
                    console.error("Location error:", err);
                    setLocationName("San Francisco, US (Default)");
                }
            );
        }
    }, []);

    // Animate the radar layer if playing
    useEffect(() => {
        let interval;
        if (playing && timestamps.length > 0) {
            interval = setInterval(() => {
                setCurrentIndex(prev => {
                    const next = prev + 1;
                    if (next >= timestamps.length) {
                        if (!isLooping) {
                            setPlaying(false);
                            return prev;
                        }
                        return 0;
                    }
                    setRadarTime(timestamps[next]);
                    return next;
                });
            }, playbackSpeed);
        } else if (!playing && interval) {
            clearInterval(interval);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [playing, timestamps, playbackSpeed, isLooping]);

    const handleMyLoc = () => {
        setLocationName("Locating...");
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const lat = pos.coords.latitude;
                    const lon = pos.coords.longitude;
                    setPosition([lat, lon]);
                    updateLocationDetails(lat, lon);
                    updateMapDetails(lat, lon);
                }
            );
        }
    };

    const handleLocationSelect = (location) => {
        setPosition([location.latitude, location.longitude]);
        const admin = location.admin1 || location.country || "";
        setLocationName(`${location.name}${admin ? `, ${admin}` : ''}`);
        updateMapDetails(location.latitude, location.longitude);
    };

    const handleMapClick = (lat, lon) => {
        setPosition([lat, lon]);
        updateLocationDetails(lat, lon);
        updateMapDetails(lat, lon);
    };

    const formatTimestamp = (ts) => {
        if (!ts) return "Loading...";
        const d = new Date(ts * 1000);
        return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', month: 'short', day: 'numeric' });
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
                    <HeaderSearch onLocationSelect={handleLocationSelect} />
                    <div className="flex gap-2">
                        <button className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/5 dark:bg-primary/10 hover:bg-primary/20 transition-colors">
                            <span className="material-symbols-outlined text-xl">notifications</span>
                            <span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900 hidden"></span>
                        </button>
                        <button className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/5 dark:bg-primary/10 hover:bg-primary/20 transition-colors">
                            <span className="material-symbols-outlined text-xl">account_circle</span>
                        </button>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 px-4 py-8 lg:px-40">
                {/* Sidebar - Map Layers */}
                <Sidebar className="hidden lg:flex lg:col-span-3 shadow-sm border border-slate-200/60 dark:border-slate-800" />

                {/* Main Map Area */}
                <main className="lg:col-span-9 relative flex flex-col bg-slate-100 dark:bg-slate-950 rounded-3xl overflow-hidden shadow-2xl min-h-[700px]">

                    {/* Interactive Leaflet Map replacing static image */}
                    <div className="absolute inset-0 z-0 overflow-hidden bg-slate-200 dark:bg-slate-800">
                        <MapContainer
                            center={position}
                            zoom={10}
                            maxZoom={18}
                            zoomControl={false}
                            style={{ height: "100%", width: "100%", zIndex: 0 }}
                        >
                            {/* Base Map Layer (CartoDB Dark Matter / Positron) */}
                            <TileLayer
                                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                                attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                                maxZoom={19}
                            />

                            {/* Dynamic Weather Radar Layer from Rainviewer */}
                            {radarTime && (
                                <TileLayer
                                    key={radarTime} // Force re-render on time change for animation
                                    url={`https://tilecache.rainviewer.com/v2/radar/${radarTime}/256/{z}/{x}/{y}/4/1_1.png`}
                                    opacity={0.65}
                                    zIndex={10}
                                    maxNativeZoom={6}
                                    maxZoom={18}
                                />
                            )}
                            <MapRecenter center={position} />
                            <MapClickHandler onMapClick={handleMapClick} />

                            <CircleMarker
                                center={position}
                                radius={10}
                                pathOptions={{
                                    color: 'white',
                                    weight: 2,
                                    fillColor: getPrecipColor(mapDetails.precip),
                                    fillOpacity: 0.9
                                }}
                            />
                        </MapContainer>
                    </div>

                    {/* Floating Map Controls */}
                    <div className="absolute top-6 right-6 z-10 flex flex-col gap-3 pointer-events-auto">
                        <button onClick={handleMyLoc} title="My Location" className="p-3 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 text-primary hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                            <span className="material-symbols-outlined">my_location</span>
                        </button>
                    </div>

                    {/* Map Details Panel */}
                    <div className="absolute top-24 right-6 z-10 pointer-events-none hidden md:block w-56">
                        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 pointer-events-auto">
                            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
                                <span className="material-symbols-outlined text-primary text-lg">public</span>
                                Map Details
                            </h3>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5"><span className="material-symbols-outlined text-[14px]">thermostat</span>Temp</span>
                                    <span className="text-sm font-black text-slate-900 dark:text-slate-100">{mapDetails.temp !== null ? `${mapDetails.temp}°` : '--'}</span>
                                </div>
                                <div className="h-px w-full bg-slate-100 dark:bg-slate-800/80"></div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5"><span className="material-symbols-outlined text-[14px]">water_drop</span>Precip</span>
                                    <span className="text-sm font-black text-blue-500">{mapDetails.precip !== null ? `${mapDetails.precip}mm` : '--'}</span>
                                </div>
                                <div className="h-px w-full bg-slate-100 dark:bg-slate-800/80"></div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5"><span className="material-symbols-outlined text-[14px]">air</span>Wind</span>
                                    <span className="text-sm font-black text-slate-900 dark:text-slate-100">{mapDetails.wind !== null ? `${mapDetails.wind}km/h` : '--'}</span>
                                </div>
                                <div className="h-px w-full bg-slate-100 dark:bg-slate-800/80"></div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5"><span className="material-symbols-outlined text-[14px]">humidity_percentage</span>Humidity</span>
                                    <span className="text-sm font-black text-slate-900 dark:text-slate-100">{mapDetails.humidity !== null ? `${mapDetails.humidity}%` : '--'}</span>
                                </div>
                                <div className="h-px w-full bg-slate-100 dark:bg-slate-800/80"></div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5"><span className="material-symbols-outlined text-[14px]">light_mode</span>UV Index</span>
                                    <span className="text-sm font-black text-orange-500">{mapDetails.uv !== null ? mapDetails.uv : '--'}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Location Badge Overlay */}
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border border-slate-200 dark:border-slate-800 flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary text-sm flex-shrink-0 animate-pulse">location_on</span>
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate max-wxs md:max-w-sm">{locationName}</span>
                        </div>
                    </div>

                    {/* Radar Legend Overlay */}
                    <div className="absolute top-6 left-6 z-10 pointer-events-none">
                        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-xl p-3 shadow-lg border border-slate-200 dark:border-slate-800">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Precipitation (dbZ)</span>
                            </div>
                            <div className="flex items-center gap-0.5 opacity-90">
                                <div className="h-2 w-8 bg-[#8bf80a] rounded-l-sm"></div>
                                <div className="h-2 w-8 bg-[#f8ff00]"></div>
                                <div className="h-2 w-8 bg-[#ffc300]"></div>
                                <div className="h-2 w-8 bg-[#ff5d00]"></div>
                                <div className="h-2 w-8 bg-[#ff0000]"></div>
                                <div className="h-2 w-8 bg-[#ba0000]"></div>
                                <div className="h-2 w-8 bg-[#ff00ff] rounded-r-sm"></div>
                            </div>
                            <div className="flex justify-between mt-1 px-0.5">
                                <span className="text-[9px] text-slate-500 font-bold">Light</span>
                                <span className="text-[9px] text-slate-500 font-bold">Heavy</span>
                            </div>
                        </div>
                    </div>

                    {/* Timeline/Player Controls */}
                    <div className="mt-auto w-full p-6 z-10 pointer-events-none">
                        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 pointer-events-auto @container">
                            <div className="flex flex-col @[600px]:flex-row @[600px]:items-center gap-4">
                                <div className="flex items-center gap-3 shrink-0">
                                    <button
                                        onClick={() => setPlaying(!playing)}
                                        className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/25 transition-transform active:scale-95"
                                    >
                                        <span className="material-symbols-outlined fill-current text-2xl">{playing ? 'pause' : 'play_arrow'}</span>
                                    </button>
                                    <div className="flex flex-col w-32">
                                        <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Live Radar</span>
                                        <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                            {formatTimestamp(radarTime)}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex-1 flex flex-col gap-2 relative">
                                    <div className="flex justify-between text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                                        <span>Past 2 Hrs</span>
                                        <span>Now</span>
                                    </div>
                                    <div className="relative h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                        <div
                                            className="absolute left-0 top-0 h-full bg-primary transition-all duration-300 pointer-events-none"
                                            style={{ width: `${timestamps.length > 0 ? ((currentIndex / (timestamps.length - 1)) * 100) : 0}%` }}
                                        ></div>
                                        {/* Playhead dot */}
                                        <div
                                            className="absolute top-[50%] -translate-y-[50%] -ml-2 size-4 bg-white dark:bg-slate-900 border-2 border-primary rounded-full z-20 pointer-events-none transition-all duration-300"
                                            style={{ left: `${timestamps.length > 0 ? ((currentIndex / (timestamps.length - 1)) * 100) : 0}%` }}
                                        ></div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        onClick={() => setPlaybackSpeed(prev => prev === 600 ? 300 : prev === 300 ? 150 : 600)}
                                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                                    >
                                        <span>Speed: {playbackSpeed === 600 ? '1x' : playbackSpeed === 300 ? '2x' : '4x'}</span>
                                        <span className="material-symbols-outlined text-sm">expand_more</span>
                                    </button>
                                    <button
                                        onClick={() => setIsLooping(!isLooping)}
                                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition ${isLooping ? 'bg-primary/10 text-primary dark:bg-primary/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                                    >
                                        <span className="material-symbols-outlined text-sm">history</span>
                                        <span>Loop</span>
                                    </button>
                                </div>
                            </div>

                            {/* Live Time Ticks */}
                            <div className="mt-4 flex justify-between px-2 overflow-hidden relative">
                                {timestamps.map((ts, idx) => {
                                    // Make every other tick slightly faded/shorter to avoid crowding exactly like the design
                                    const isMajor = idx % 2 === 0;
                                    const isActive = idx === currentIndex;
                                    const date = new Date(ts * 1000);
                                    const timeLabel = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

                                    return (
                                        <div
                                            key={ts}
                                            className={`flex flex-col items-center gap-1 cursor-pointer transition-all hover:opacity-100 ${!isMajor && !isActive ? 'opacity-50' : ''}`}
                                            onClick={() => {
                                                setCurrentIndex(idx);
                                                setRadarTime(ts);
                                                setPlaying(false); // Pause if user clicks to scrub manually
                                            }}
                                        >
                                            <div className={`${isActive ? 'h-2 w-[3px] bg-primary rounded-full' : 'h-1 w-0.5 bg-slate-300 dark:bg-slate-700'}`}></div>
                                            {(isMajor || isActive) ? (
                                                <span className={`text-[9px] ${isActive ? 'text-primary font-bold' : 'text-slate-400 font-medium'}`}>{timeLabel}</span>
                                            ) : (
                                                <span className="text-[9px] text-transparent select-none">{timeLabel}</span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Radar;
