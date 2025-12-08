import React, { useMemo } from 'react';
import { FaKeyboard, FaCheck, FaTimes, FaChartBar } from 'react-icons/fa';

const Stats = ({ stats }) => {
  const { wpm, accuracy, correctChars, incorrectChars, correctWords, incorrectWords } = stats;

  // Calculate total characters and words
  const totalChars = useMemo(() => correctChars + incorrectChars, [correctChars, incorrectChars]);
  const totalWords = useMemo(() => correctWords + incorrectWords, [correctWords, incorrectWords]);

  // Format accuracy to 2 decimal places
  const formattedAccuracy = useMemo(() => 
    accuracy.toFixed(2), [accuracy]
  );

  return (
    <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mt-8">
      <h2 className="text-2xl font-bold mb-6 flex items-center">
        <FaChartBar className="mr-2 text-primary" />
        Test Results
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* WPM */}
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-medium">Speed</h3>
            <FaKeyboard className="text-blue-500" />
          </div>
          <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">{wpm} <span className="text-lg">WPM</span></p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Words per minute</p>
        </div>

        {/* Accuracy */}
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-medium">Accuracy</h3>
            <FaCheck className="text-green-500" />
          </div>
          <p className="text-4xl font-bold text-green-600 dark:text-green-400">{formattedAccuracy}<span className="text-lg">%</span></p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Correct characters</p>
        </div>

        {/* Characters */}
        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
          <h3 className="text-lg font-medium mb-2">Characters</h3>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Correct</p>
              <p className="text-xl font-semibold text-green-600 dark:text-green-400">{correctChars}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Incorrect</p>
              <p className="text-xl font-semibold text-red-600 dark:text-red-400">{incorrectChars}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total</p>
              <p className="text-xl font-semibold">{totalChars}</p>
            </div>
          </div>
        </div>

        {/* Words */}
        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
          <h3 className="text-lg font-medium mb-2">Words</h3>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Correct</p>
              <p className="text-xl font-semibold text-green-600 dark:text-green-400">{correctWords}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Incorrect</p>
              <p className="text-xl font-semibold text-red-600 dark:text-red-400">{incorrectWords}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total</p>
              <p className="text-xl font-semibold">{totalWords}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;
