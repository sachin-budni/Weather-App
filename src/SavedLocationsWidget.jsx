import React from 'react';
import { useSavedLocations } from './SavedLocationsContext';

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

const getCountryFlag = (cc) => {
    if (!cc || cc.length !== 2) return '';
    return String.fromCodePoint(...cc.toUpperCase().split('').map(c => 127397 + c.charCodeAt(0)));
};

const SavedLocationsWidget = ({ onSelectLocation }) => {
    const { savedLocations, removeLocation, getWeather } = useSavedLocations();

    if (savedLocations.length === 0) {
        return (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                    <span className="material-symbols-outlined text-primary text-lg">bookmark</span>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Saved Locations</h3>
                </div>
                <div className="text-center py-6">
                    <span className="material-symbols-outlined text-3xl text-slate-300 dark:text-slate-600">add_location_alt</span>
                    <p className="text-xs text-slate-400 mt-2">Search a city and click the bookmark icon to save it here</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>bookmark</span>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Saved Locations</h3>
                </div>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">{savedLocations.length}</span>
            </div>
            <div className="space-y-2 max-h-[280px] overflow-y-auto custom-scrollbar">
                {savedLocations.map((loc) => {
                    const weather = getWeather(loc.latitude, loc.longitude);
                    return (
                        <button
                            key={loc.id}
                            onClick={() => onSelectLocation && onSelectLocation(loc)}
                            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left group"
                        >
                            <span className="text-lg flex-shrink-0">{getCountryFlag(loc.country_code) || '📍'}</span>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate">{loc.name}</p>
                                <p className="text-[10px] text-slate-400 truncate">{[loc.admin1, loc.country].filter(Boolean).join(', ')}</p>
                            </div>
                            {weather ? (
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    <span className="material-symbols-outlined text-lg text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                                        {getWeatherIcon(weather.weather_code, weather.is_day)}
                                    </span>
                                    <span className="text-sm font-black text-slate-800 dark:text-slate-100">{Math.round(weather.temperature_2m)}°</span>
                                </div>
                            ) : (
                                <span className="text-xs text-slate-400">...</span>
                            )}
                            <button
                                onClick={(e) => { e.stopPropagation(); removeLocation(loc.id); }}
                                className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-all flex-shrink-0"
                                title="Remove"
                            >
                                <span className="material-symbols-outlined text-sm">close</span>
                            </button>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default SavedLocationsWidget;
