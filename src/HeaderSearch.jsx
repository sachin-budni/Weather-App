import React, { useState, useEffect } from 'react';
import axios from 'axios';

const HeaderSearch = ({ onLocationSelect, className = "relative w-full max-w-md hidden md:block z-50", placeholder = "Search cities..." }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);

    // Search handler
    useEffect(() => {
        if (searchQuery.length < 3) {
            setSearchResults([]);
            return;
        }
        const delaySearch = setTimeout(async () => {
            setIsSearching(true);
            try {
                const res = await axios.get(`https://geocoding-api.open-meteo.com/v1/search?name=${searchQuery}&count=5&language=en&format=json`);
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
        }, 500);

        return () => clearTimeout(delaySearch);
    }, [searchQuery]);

    const handleSelectLocation = (result) => {
        if (onLocationSelect) {
            onLocationSelect(result);
        }
        setSearchQuery("");
        setShowDropdown(false);
    };

    return (
        <div className={className}>
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>
            <input
                className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary/20"
                placeholder={placeholder}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => { if (searchResults.length > 0) setShowDropdown(true); }}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
            />
            {isSearching && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <span className="animate-spin size-4 border-2 border-primary border-t-transparent rounded-full flex"></span>
                </div>
            )}
            {showDropdown && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden z-[60]">
                    {searchResults.map((result) => (
                        <button
                            key={result.id}
                            onClick={() => handleSelectLocation(result)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left border-b border-slate-50 dark:border-slate-800 last:border-0"
                        >
                            <span className="material-symbols-outlined text-slate-400 flex-shrink-0">location_on</span>
                            <div className="flex flex-col overflow-hidden">
                                <span className="text-sm font-bold text-slate-700 dark:text-slate-300 truncate">{result.name}</span>
                                <span className="text-xs text-slate-500 truncate">
                                    {result.admin1 ? `${result.admin1}, ` : ''}{result.country}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default HeaderSearch;
