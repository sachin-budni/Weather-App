import React from 'react';
import Sidebar from './Sidebar';
import HeaderSearch from './HeaderSearch';

const Settings = () => {
    return (
        <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-slate-100">
            {/* Top Navigation Bar */}
            <header className="flex items-center justify-between border-b border-primary/10 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md px-6 py-4 sticky top-0 z-50 lg:px-40">
                <div className="flex items-center gap-2 text-primary">
                    <span className="material-symbols-outlined text-3xl font-bold">filter_drama</span>
                    <h2 className="text-slate-900 dark:text-slate-100 text-xl font-bold tracking-tight">WeatherNow</h2>
                </div>
                <div className="flex flex-1 justify-end gap-4">
                    <HeaderSearch />
                    <div className="flex items-center gap-4">
                        <button className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg relative">
                            <span className="material-symbols-outlined">notifications</span>
                            <span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
                        </button>
                        <div className="h-8 w-px bg-slate-200 dark:border-slate-800"></div>
                        <div className="flex items-center gap-3">
                            <div className="text-right hidden sm:block">
                                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-none">Alex Johnson</p>
                                <p className="text-[10px] text-slate-500 font-medium">Premium Member</p>
                            </div>
                            <div className="size-10 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden border-2 border-primary/20">
                                <img className="w-full h-full object-cover" data-alt="User profile avatar of a man" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDPS_0uzaTxhA1oFkMPld7nvhOkd4XnnTep-SrQwaxM8egu_67ix6WuoV7iV1Ii1jDZ7R-DdSeHp4PPF3-wrIci59KbBV_gpqGKgumWoNA8OlUzwFrh7uHFdoA4amxCx0151TGHIPJ8DWBPsSsSMk-ikmgxrxNHSrsKkAW_Zs58w12rVOeYgpeB8ovPLjTXc0jtabjV_C8k9DkRYaXQXQeL3LuKlqhp94aV9Cpq4QBBUlChs-6dMNe7ajfrdxA0jQdX5s5l9I8d9Q" />
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="flex-1 px-4 py-8 lg:px-40">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Sidebar / Navigation - Hidden on Mobile, Visible on Desktop */}
                    <Sidebar className="hidden lg:flex lg:col-span-3 shadow-sm border border-slate-200/60 dark:border-slate-800" />

                    {/* Main Settings Content */}
                    <div className="lg:col-span-9 space-y-8">
                        <div className="max-w-4xl mx-auto space-y-8">
                            {/* Page Title */}
                            <div>
                                <h1 className="text-3xl font-black tracking-tight">Settings</h1>
                                <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your account preferences and application display.</p>
                            </div>

                            {/* Account Management Section */}
                            <section className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                                    <h2 className="text-lg font-bold">Account Management</h2>
                                </div>
                                <div className="p-6">
                                    <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                                        <div className="relative">
                                            <div className="w-24 h-24 rounded-full bg-slate-100 border-4 border-white dark:border-slate-800 shadow-sm bg-cover" data-alt="Large user profile photo placeholder" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCBE9uHgfg0ppl_m4SIZLb_nWxcqD25KTPJhYEMqVzVfS3RuXMMtbDQ5ZE15dpoIx2FXq2ImxtamsTfXlBxudJD2sROq4rqimpWnJKqrVqf-XdyOffi71mDus_I-GPIdGkF8Hi5v3-L9ENuwdz1ZWQIaiLaiVsEdsqMWmaVPYRKW4zdEv_iGmlGqbhpbQPKchR4iTHSG-fXNWmFA5ytPE50bBI09Y8KJeXjnbdZmZmKS88gXTtVPmN5v_k70GHPQsgbOX-jgi0DGg")' }}></div>
                                            <button className="absolute bottom-0 right-0 bg-primary text-white p-1.5 rounded-full shadow-lg hover:bg-primary/90">
                                                <span className="material-symbols-outlined text-sm">photo_camera</span>
                                            </button>
                                        </div>
                                        <div className="flex-1 text-center md:text-left">
                                            <h3 className="text-xl font-bold">Alex Johnson</h3>
                                            <p className="text-slate-500 dark:text-slate-400">alex.johnson@example.com</p>
                                            <div className="mt-2 flex flex-wrap justify-center md:justify-start gap-2">
                                                <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-semibold rounded">PRO Member</span>
                                                <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 text-xs font-semibold rounded">Since Jan 2024</span>
                                            </div>
                                        </div>
                                        <button className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-sm rounded-lg transition-colors mt-4 md:mt-0">
                                            Edit Profile
                                        </button>
                                    </div>
                                </div>
                            </section>

                            {/* Display Units Section */}
                            <section className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                                    <h2 className="text-lg font-bold">Display Units</h2>
                                </div>
                                <div className="p-6 space-y-6">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div>
                                            <h3 className="font-semibold">Temperature</h3>
                                            <p className="text-xs text-slate-500">Choose your preferred temperature unit.</p>
                                        </div>
                                        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                                            <button className="px-4 py-1.5 bg-white dark:bg-slate-700 shadow-sm rounded-md text-sm font-bold text-primary">Celsius (°C)</button>
                                            <button className="px-4 py-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700">Fahrenheit (°F)</button>
                                        </div>
                                    </div>
                                    <hr className="border-slate-100 dark:border-slate-800" />
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div>
                                            <h3 className="font-semibold">Wind Speed</h3>
                                            <p className="text-xs text-slate-500">Select measurement for wind dynamics.</p>
                                        </div>
                                        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                                            <button className="px-4 py-1.5 bg-white dark:bg-slate-700 shadow-sm rounded-md text-sm font-bold text-primary">km/h</button>
                                            <button className="px-4 py-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700">mph</button>
                                            <button className="px-4 py-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700">m/s</button>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Notifications Section */}
                            <section className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                                    <h2 className="text-lg font-bold">Notifications</h2>
                                </div>
                                <div className="p-6 space-y-6">
                                    {/* Switch 1 */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex gap-4">
                                            <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600">
                                                <span className="material-symbols-outlined">warning</span>
                                            </div>
                                            <div>
                                                <h3 className="font-semibold">Severe Weather Alerts</h3>
                                                <p className="text-xs text-slate-500">Real-time alerts for storms, floods, and extreme heat.</p>
                                            </div>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input defaultChecked className="sr-only peer" type="checkbox" />
                                            <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                        </label>
                                    </div>
                                    {/* Switch 2 */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex gap-4">
                                            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                                                <span className="material-symbols-outlined">today</span>
                                            </div>
                                            <div>
                                                <h3 className="font-semibold">Daily Forecast Summary</h3>
                                                <p className="text-xs text-slate-500">Get a morning summary of the day's weather conditions.</p>
                                            </div>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input defaultChecked className="sr-only peer" type="checkbox" />
                                            <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                        </label>
                                    </div>
                                    {/* Switch 3 */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex gap-4">
                                            <div className="w-10 h-10 rounded-lg bg-cyan-100 dark:bg-cyan-900/30 flex items-center justify-center text-cyan-600">
                                                <span className="material-symbols-outlined">umbrella</span>
                                            </div>
                                            <div>
                                                <h3 className="font-semibold">Rain Start/Stop</h3>
                                                <p className="text-xs text-slate-500">Know exactly when rain is about to start or stop at your location.</p>
                                            </div>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input className="sr-only peer" type="checkbox" />
                                            <div className="w-11 h-6 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                        </label>
                                    </div>
                                </div>
                            </section>

                            {/* Save Changes Footer */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                                <button className="px-6 py-2 border border-slate-200 dark:border-slate-700 text-sm font-bold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Discard</button>
                                <button className="px-6 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors shadow-md shadow-primary/20">Save Settings</button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Settings;
