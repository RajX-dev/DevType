import React, { useState, useEffect } from 'react';
import TypingBox from './components/TypingBox';
import Timer from './components/Timer';
import Stats from './components/Stats';
import Navbar from './components/Navbar';
import { FaKeyboard, FaGithub } from 'react-icons/fa';

const App = () => {
  const [theme, setTheme] = useState('dark');
  const [language, setLanguage] = useState('cpp');
  const [time, setTime] = useState(60);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [isReadyToType, setIsReadyToType] = useState(true); // Allow typing immediately on first load
  const [typingBoxKey, setTypingBoxKey] = useState(0); // forces TypingBox rerender

  const [stats, setStats] = useState({
    wpm: 0,
    accuracy: 0,
    correctChars: 0,
    incorrectChars: 0,
    correctWords: 0,
    incorrectWords: 0,
  });

  // Toggle dark/light theme
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.classList.toggle('dark');
  };

  // Timer start
  const handleTimerStart = () => {
    setIsRunning(true);
    setIsFinished(false);
  };

  // Timer end
  const handleTimerEnd = () => {
    setIsRunning(false);
    setIsFinished(true);
    setShowStats(true);
  };

  // Update stats
  const updateStats = (newStats) => {
    setStats(newStats);
  };

  // Manual reset
  const resetTest = () => {
    setIsRunning(false);
    setIsFinished(false);
    setShowStats(false);
    setIsReadyToType(true); // allow typing now
    setStats({
      wpm: 0,
      accuracy: 0,
      correctChars: 0,
      incorrectChars: 0,
      correctWords: 0,
      incorrectWords: 0,
    });
    setTypingBoxKey((prev) => prev + 1); // force rerender TypingBox
  };

  // Set dark theme on load
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }, []);

  return (
      <div className="min-h-screen bg-background text-text transition-colors duration-200">
        <Navbar
            theme={theme}
            toggleTheme={toggleTheme}
            language={language}
            setLanguage={setLanguage}
            time={time}
            setTime={setTime}
        />

        <main className="container mx-auto px-4 py-8 flex flex-col items-center">
          <Timer
              time={time}
              isRunning={isRunning}
              onStart={handleTimerStart}
              onEnd={handleTimerEnd}
              onReset={resetTest}
          />

          <TypingBox
              key={typingBoxKey}
              language={language}
              isRunning={isRunning}
              isFinished={isFinished}
              isReadyToType={isReadyToType} // pass prop
              onStart={handleTimerStart}    // called on first keypress
              onFinish={handleTimerEnd}
              updateStats={updateStats}
          />

          {showStats && <Stats stats={stats} />}
        </main>

        <footer className="container mx-auto px-4 py-6 text-center text-sm text-gray-500">
          <p>made by Raj</p>
        </footer>
      </div>
  );
};

export default App;
