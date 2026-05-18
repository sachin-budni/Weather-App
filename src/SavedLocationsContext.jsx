import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const SavedLocationsContext = createContext();

export const SavedLocationsProvider = ({ children }) => {
    const [savedLocations, setSavedLocations] = useState(() => {
        try {
            const stored = localStorage.getItem('weathernow-saved-locations');
            return stored ? JSON.parse(stored) : [];
        } catch { return []; }
    });

    const [weatherCache, setWeatherCache] = useState({});

    // Persist
    useEffect(() => {
        localStorage.setItem('weathernow-saved-locations', JSON.stringify(savedLocations));
    }, [savedLocations]);

    // Fetch mini weather for all saved locations
    useEffect(() => {
        const fetchAll = async () => {
            const newCache = { ...weatherCache };
            for (const loc of savedLocations) {
                const key = `${loc.latitude}_${loc.longitude}`;
                // refresh if older than 15 min
                if (newCache[key] && Date.now() - newCache[key]._ts < 900000) continue;
                try {
                    const res = await axios.get(
                        `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,weather_code,is_day&timezone=auto`
                    );
                    newCache[key] = { ...res.data.current, _ts: Date.now() };
                } catch (e) {
                    console.error('Failed to fetch weather for', loc.name, e);
                }
            }
            setWeatherCache(newCache);
        };
        if (savedLocations.length > 0) fetchAll();
    }, [savedLocations]);

    const addLocation = (location) => {
        const exists = savedLocations.some(l => l.id === location.id);
        if (!exists) {
            setSavedLocations(prev => [...prev, {
                id: location.id,
                name: location.name,
                admin1: location.admin1,
                country: location.country,
                country_code: location.country_code,
                latitude: location.latitude,
                longitude: location.longitude,
            }]);
        }
    };

    const removeLocation = (id) => {
        setSavedLocations(prev => prev.filter(l => l.id !== id));
    };

    const isLocationSaved = (id) => savedLocations.some(l => l.id === id);

    const getWeather = (lat, lon) => {
        const key = `${lat}_${lon}`;
        return weatherCache[key] || null;
    };

    return (
        <SavedLocationsContext.Provider value={{ savedLocations, addLocation, removeLocation, isLocationSaved, getWeather }}>
            {children}
        </SavedLocationsContext.Provider>
    );
};

export const useSavedLocations = () => useContext(SavedLocationsContext);
