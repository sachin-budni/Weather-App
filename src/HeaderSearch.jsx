import React, { useState, useEffect } from 'react';
import axios from 'axios';

const HeaderSearch = ({ onLocationSelect, className = "relative w-full max-w-md hidden md:block z-50", placeholder = "Search cities..." }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const [hoveredId, setHoveredId] = useState(null);

    // Search handler
    useEffect(() => {
        if (searchQuery.length < 3) {
            setSearchResults([]);
            return;
        }
        const delaySearch = setTimeout(async () => {
            setIsSearching(true);
            try {
                const res = await axios.get(`https://geocoding-api.open-meteo.com/v1/search?name=${searchQuery}&count=6&language=en&format=json`);
                if (res.data && res.data.results) {
                    setSearchResults(res.data.results);
                    setShowDropdown(true);
                } else {
                    setSearchResults([]);
                }
            } catch (err) {
                console.error("Search error:", err);
            }
            setIsSearching(false);
        }, 400);

        return () => clearTimeout(delaySearch);
    }, [searchQuery]);

    const handleSelectLocation = (result) => {
        if (onLocationSelect) {
            onLocationSelect(result);
        }
        setSearchQuery("");
        setShowDropdown(false);
        setHoveredId(null);
    };

    const getCountryFlag = (countryCode) => {
        if (!countryCode || countryCode.length !== 2) return '';
        const codePoints = countryCode
            .toUpperCase()
            .split('')
            .map(char => 127397 + char.charCodeAt(0));
        return String.fromCodePoint(...codePoints);
    };

    const formatPopulation = (pop) => {
        if (!pop) return null;
        if (pop >= 1000000) return `${(pop / 1000000).toFixed(1)}M`;
        if (pop >= 1000) return `${(pop / 1000).toFixed(0)}K`;
        return pop.toString();
    };

    const formatElevation = (elev) => {
        if (elev === null || elev === undefined) return null;
        return `${Math.round(elev)}m`;
    };

    return (
        <div className={`${className} relative`}>
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg pointer-events-none">search</span>
            <input
                className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-xl pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 focus:outline-none transition-shadow"
                placeholder={placeholder}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => { if (searchResults.length > 0) setShowDropdown(true); }}
                onBlur={() => setTimeout(() => setShowDropdown(false), 250)}
            />
            {isSearching && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <span className="animate-spin size-4 border-2 border-primary border-t-transparent rounded-full flex"></span>
                </div>
            )}
            {showDropdown && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-[60] animate-in fade-in slide-in-from-top-2 duration-200">
                    {/* Dropdown header */}
                    <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {searchResults.length} location{searchResults.length > 1 ? 's' : ''} found
                        </p>
                    </div>

                    {searchResults.map((result) => {
                        const isHovered = hoveredId === result.id;
                        return (
                            <button
                                key={result.id}
                                onClick={() => handleSelectLocation(result)}
                                onMouseEnter={() => setHoveredId(result.id)}
                                onMouseLeave={() => setHoveredId(null)}
                                className="w-full flex items-start gap-3 px-4 py-3.5 hover:bg-blue-50/60 dark:hover:bg-slate-800/70 transition-all text-left border-b border-slate-50 dark:border-slate-800/50 last:border-0 group"
                            >
                                {/* Country flag or location icon */}
                                <div className="flex-shrink-0 mt-0.5">
                                    {result.country_code ? (
                                        <span className="text-xl leading-none">{getCountryFlag(result.country_code)}</span>
                                    ) : (
                                        <span className="material-symbols-outlined text-slate-400">location_on</span>
                                    )}
                                </div>

                                {/* Location info */}
                                <div className="flex flex-col overflow-hidden flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">
                                            {result.name}
                                        </span>
                                        {result.population && (
                                            <span className="flex-shrink-0 text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-md">
                                                {formatPopulation(result.population)} pop
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                        {[result.admin1, result.admin2, result.country].filter(Boolean).join(', ')}
                                    </span>

                                    {/* Expanded details on hover */}
                                    <div className={`overflow-hidden transition-all duration-200 ease-out ${isHovered ? 'max-h-24 opacity-100 mt-2' : 'max-h-0 opacity-0 mt-0'}`}>
                                        <div className="flex flex-wrap gap-x-4 gap-y-1">
                                            <span className="flex items-center gap-1 text-[10px] text-slate-400">
                                                <span className="material-symbols-outlined text-[12px]">my_location</span>
                                                {result.latitude?.toFixed(2)}°, {result.longitude?.toFixed(2)}°
                                            </span>
                                            {result.elevation !== null && result.elevation !== undefined && (
                                                <span className="flex items-center gap-1 text-[10px] text-slate-400">
                                                    <span className="material-symbols-outlined text-[12px]">terrain</span>
                                                    {formatElevation(result.elevation)}
                                                </span>
                                            )}
                                            {result.timezone && (
                                                <span className="flex items-center gap-1 text-[10px] text-slate-400">
                                                    <span className="material-symbols-outlined text-[12px]">schedule</span>
                                                    {result.timezone}
                                                </span>
                                            )}
                                            {result.feature_code && (
                                                <span className="flex items-center gap-1 text-[10px] text-slate-400">
                                                    <span className="material-symbols-outlined text-[12px]">category</span>
                                                    {result.feature_code}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Arrow indicator */}
                                <span className={`material-symbols-outlined text-sm flex-shrink-0 mt-1 transition-all duration-200 ${isHovered ? 'text-primary translate-x-0 opacity-100' : 'text-slate-300 -translate-x-1 opacity-0'}`}>
                                    arrow_forward
                                </span>
                            </button>
                        );
                    })}

                    {/* Quick tip footer */}
                    <div className="px-4 py-2 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800">
                        <p className="text-[10px] text-slate-400 flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[12px]">info</span>
                            Select a location to view weather details
                        </p>
                    </div>
                </div>
            )}

            {/* No results message */}
            {showDropdown && searchResults.length === 0 && searchQuery.length >= 3 && !isSearching && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-[60] p-6 text-center">
                    <span className="material-symbols-outlined text-3xl text-slate-300 mb-2">location_off</span>
                    <p className="text-sm font-bold text-slate-500">No locations found</p>
                    <p className="text-xs text-slate-400 mt-1">Try a different city name</p>
                </div>
            )}
        </div>
    );
};

export default HeaderSearch;
