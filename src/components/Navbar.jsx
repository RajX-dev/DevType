import React from 'react';
import { FaMoon, FaSun, FaClock } from 'react-icons/fa';

const Navbar = ({ theme, toggleTheme, language, setLanguage, time, setTime }) => {
    const languages = [
        { id: 'cpp', name: 'C++' },
        { id: 'java', name: 'Java' },
        { id: 'python', name: 'Python' },
    ];

    const times = [15, 30, 60, 120];

    return (
        <nav className="bg-gray-800 text-white px-6 py-3 flex justify-between items-center shadow-md w-full">
            {/* Logo */}
            <h1 className="text-xl font-bold tracking-wider">DevType</h1>

            {/* Controls */}
            <div className="flex items-center gap-6">
                {/* Theme Button */}
                <button
                    onClick={toggleTheme}
                    className="text-xl hover:text-yellow-400 transition-colors"
                    title="Toggle Theme"
                >
                    {theme === 'dark' ? <FaSun /> : <FaMoon />}
                </button>

                {/* Language Selector */}
                <div className="flex items-center gap-2">
                    <label htmlFor="language" className="text-sm hidden sm:block">
                        Lang
                    </label>
                    <select
                        id="language"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="bg-gray-700 text-white text-sm px-2 py-1 rounded"
                    >
                        {languages.map((lang) => (
                            <option key={lang.id} value={lang.id}>
                                {lang.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Timer Selector */}
                <div className="flex items-center gap-2">
                    <FaClock className="text-sm" />
                    <select
                        value={time}
                        onChange={(e) => setTime(Number(e.target.value))}
                        className="bg-gray-700 text-white text-sm px-2 py-1 rounded"
                    >
                        {times.map((t) => (
                            <option key={t} value={t}>
                                {t}s
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
