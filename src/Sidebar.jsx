import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = ({ className = "" }) => {
    const location = useLocation();

    const navItems = [
        { name: 'Dashboard', path: '/', icon: 'dashboard' },
        { name: 'Map View', path: '/map', icon: 'map', multiline: true },
        { name: 'History', path: '/history', icon: 'history', fillActive: true },
        { name: 'Alerts', path: '/alerts', icon: 'warning', fillActive: true },
        { name: 'Compare', path: '/compare', icon: 'compare_arrows', fillActive: true },
        { name: 'Settings', path: '/settings', icon: 'settings', fillActive: true },
    ];

    return (
        <aside className={`flex flex-col h-full bg-[#f7f8f9] dark:bg-slate-900 rounded-[2rem] p-6 ${className}`}>
            <nav className="flex flex-col gap-3">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    const activeClasses = "bg-[#2b8cee] text-white shadow-xl shadow-[#2b8cee]/25";
                    const inactiveClasses = "text-slate-700 hover:bg-slate-200/50 dark:text-slate-300 dark:hover:bg-slate-800/50";

                    return (
                        <Link
                            key={item.name}
                            to={item.path}
                            className={`flex flex-row items-center gap-5 px-6 py-[18px] rounded-[1.25rem] no-underline transition-all duration-300 ${isActive ? activeClasses : inactiveClasses}`}
                        >
                            <span
                                className={`material-symbols-outlined text-[26px] ${isActive ? 'text-white' : 'text-[#475569]'}`}
                                style={isActive && item.fillActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                            >
                                {item.icon}
                            </span>
                            <span className={`text-[15px] ${isActive ? 'font-bold text-white' : 'font-semibold text-[#1e293b] dark:text-slate-300'} leading-tight`}>
                                {item.multiline ? (
                                    <>Map<br />View</>
                                ) : (
                                    item.name
                                )}
                            </span>
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto pt-8">
                <div className="p-6 rounded-[1.25rem] bg-[#2b8cee] text-white w-full border border-blue-400/20 shadow-xl shadow-[#2b8cee]/20 relative overflow-hidden">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.1em] mb-4 text-white/95 relative z-10">Pro Plan</p>
                    <p className="text-[15px] leading-tight font-bold mb-6 pr-4 relative z-10">Unlock precise rainfall alerts</p>
                    <button className="w-full py-[10px] bg-white text-[#2b8cee] text-[14px] font-bold rounded-xl hover:bg-blue-50 transition-colors shadow-sm relative z-10">
                        Upgrade
                    </button>
                    {/* decorative background element for the card if needed to match design flair, though image is solid blue */}
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
