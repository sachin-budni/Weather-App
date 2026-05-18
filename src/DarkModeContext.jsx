import React, { createContext, useContext, useState, useEffect } from 'react';

const DarkModeContext = createContext();

// Auto dark mode: 6 PM to 6 AM = dark, rest = light
const getAutoMode = () => {
    const hour = new Date().getHours();
    return hour >= 18 || hour < 6;
};

export const DarkModeProvider = ({ children }) => {
    const [mode, setMode] = useState(() => {
        // 'auto' | 'light' | 'dark'
        const saved = localStorage.getItem('weathernow-theme');
        return saved || 'auto';
    });

    const isDark = mode === 'auto' ? getAutoMode() : mode === 'dark';

    // Apply class to <html>
    useEffect(() => {
        const root = document.documentElement;
        if (isDark) {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [isDark]);

    // Re-check auto mode every minute
    useEffect(() => {
        if (mode !== 'auto') return;
        const interval = setInterval(() => {
            const root = document.documentElement;
            if (getAutoMode()) root.classList.add('dark');
            else root.classList.remove('dark');
        }, 60000);
        return () => clearInterval(interval);
    }, [mode]);

    const setTheme = (newMode) => {
        setMode(newMode);
        localStorage.setItem('weathernow-theme', newMode);
    };

    const cycleMode = () => {
        const next = mode === 'auto' ? 'light' : mode === 'light' ? 'dark' : 'auto';
        setTheme(next);
    };

    return (
        <DarkModeContext.Provider value={{ mode, isDark, setTheme, cycleMode }}>
            {children}
        </DarkModeContext.Provider>
    );
};

export const useDarkMode = () => useContext(DarkModeContext);
