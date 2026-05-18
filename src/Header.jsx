import React, { useState } from 'react';
import Sidebar from './Sidebar';
import HeaderSearch from './HeaderSearch';
import { useDarkMode } from './DarkModeContext';

const Header = ({ onLocationSelect }) => {
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const { mode, isDark, cycleMode } = useDarkMode();

    const modeIcon = mode === 'auto' ? 'routine' : isDark ? 'dark_mode' : 'light_mode';
    const modeLabel = mode === 'auto' ? 'Auto (Time)' : isDark ? 'Dark' : 'Light';

    return (
        <>
            <header className="flex items-center justify-between border-b border-primary/10 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md px-6 py-4 sticky top-0 z-50 lg:px-40">
                <div className="flex items-center gap-2 text-primary">
                    <button
                        className="mr-2 flex items-center justify-center rounded-lg bg-primary/5 dark:bg-primary/10 hover:bg-primary/20 transition-colors p-2 lg:hidden"
                        onClick={() => setMobileSidebarOpen(true)}
                        aria-label="Open menu"
                    >
                        <span className="material-symbols-outlined text-2xl">menu</span>
                    </button>
                    <span className="material-symbols-outlined text-3xl font-bold">filter_drama</span>
                    <h2 className="text-slate-900 dark:text-slate-100 text-xl font-bold tracking-tight">WeatherNow</h2>
                </div>
                <div className="flex flex-1 justify-end gap-4 items-center">
                    {/* Desktop search */}
                    <HeaderSearch onLocationSelect={onLocationSelect} className={"relative w-full max-w-md hidden md:block z-50"} />

                    {/* Mobile search button */}
                    <button
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/5 dark:bg-primary/10 hover:bg-primary/20 transition-colors lg:hidden"
                        onClick={() => setSearchOpen(true)}
                        aria-label="Open search"
                    >
                        <span className="material-symbols-outlined text-xl">search</span>
                    </button>

                    <div className="flex gap-2">
                        {/* Dark Mode Toggle */}
                        <button
                            onClick={cycleMode}
                            className="flex h-10 items-center gap-2 px-3 rounded-lg bg-primary/5 dark:bg-primary/10 hover:bg-primary/20 transition-all group relative"
                            title={`Theme: ${modeLabel} — Click to cycle`}
                        >
                            <span className="material-symbols-outlined text-xl transition-transform group-hover:rotate-12" style={{ fontVariationSettings: "'FILL' 1" }}>{modeIcon}</span>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 hidden sm:inline">{modeLabel}</span>
                        </button>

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

            {/* Mobile search modal */}
            {searchOpen && (
                <div className="fixed inset-0 z-50">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setSearchOpen(false)} />
                    <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[90%] max-w-lg p-4">
                        <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-2xl border border-slate-200 dark:border-slate-800">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="font-bold">Search location</h3>
                                <button onClick={() => setSearchOpen(false)} className="p-2 rounded-md bg-slate-100 dark:bg-slate-800">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>
                            <HeaderSearch onLocationSelect={(loc) => { onLocationSelect && onLocationSelect(loc); setSearchOpen(false); }} className={"w-full"} placeholder="Search cities..." />
                        </div>
                    </div>
                </div>
            )}

            {mobileSidebarOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setMobileSidebarOpen(false)} />
                    <div className="relative h-full w-72 max-w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2 text-primary">
                                <span className="material-symbols-outlined text-2xl">filter_drama</span>
                                <h3 className="text-base font-bold">WeatherNow</h3>
                            </div>
                            <button className="p-2 rounded-md bg-white/90 dark:bg-slate-800" onClick={() => setMobileSidebarOpen(false)} aria-label="Close menu">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        <Sidebar className="flex h-[calc(100%-64px)] shadow-sm border border-slate-200/60 dark:border-slate-800" />
                    </div>
                </div>
            )}
        </>
    );
};

export default Header;
