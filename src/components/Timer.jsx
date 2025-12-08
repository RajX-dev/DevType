import React, { useState, useEffect, useRef } from 'react';
import { FaPlay, FaRedo } from 'react-icons/fa';

const Timer = ({ time, isRunning, onStart, onEnd, onReset }) => {
  const [timeLeft, setTimeLeft] = useState(time);
  const timerRef = useRef(null);

  // Reset timer when time prop changes
  useEffect(() => {
    setTimeLeft(time);
  }, [time]);

  // Handle timer logic
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            clearInterval(timerRef.current);
            onEnd();
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    } else if (!isRunning && timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning, onEnd, timeLeft]);

  // Format time as mm:ss
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle start button click
  const handleStart = () => {
    if (timeLeft === 0) {
      setTimeLeft(time);
    }
    onStart();
  };

  // Handle reset button click
  const handleReset = () => {
    setTimeLeft(time);
    onReset();
  };

  return (
    <div className="mb-8 text-center">
      <div className="text-4xl font-mono font-bold mb-4">{formatTime(timeLeft)}</div>
      <div className="flex justify-center space-x-4">
        <button
          onClick={handleStart}
          disabled={isRunning}
          className={`btn ${
            isRunning ? 'bg-gray-400 cursor-not-allowed' : 'btn-primary'
          }`}
        >
          <FaPlay className="mr-2 inline-block" /> Start
        </button>
        <button onClick={handleReset} className="btn btn-secondary">
          <FaRedo className="mr-2 inline-block" /> Reset
        </button>
      </div>
    </div>
  );
};

export default Timer;
