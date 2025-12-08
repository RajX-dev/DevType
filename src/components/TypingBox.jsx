import React, { useState, useEffect, useRef } from 'react';
import { getRandomSnippet } from '../data/codeSnippets';

const TypingBox = ({ language, isRunning, isFinished, isReadyToType, onStart, onFinish, updateStats }) => {
  const [snippet, setSnippet] = useState(null);
  const [typedText, setTypedText] = useState('');
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [incorrectChars, setIncorrectChars] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [wordCount, setWordCount] = useState({ correct: 0, incorrect: 0 });
  const [isFocused, setIsFocused] = useState(false);

  const codeContainerRef = useRef(null);

  useEffect(() => {
    loadNewSnippet();
  }, [language, isFinished]);

  useEffect(() => {
    if (isRunning && codeContainerRef.current) {
      codeContainerRef.current.focus();
    }
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && !startTime) {
      setStartTime(Date.now());
    }
    if (!isRunning) {
      setStartTime(null);
    }
  }, [isRunning]);

  useEffect(() => {
    if (isFinished && snippet) {
      const endTime = Date.now();
      const timeElapsed = (endTime - startTime) / 1000;
      const wpm = Math.round((correctChars / 5) / (timeElapsed / 60));
      const accuracy = snippet.code.length > 0
          ? (correctChars / Math.max(currentCharIndex, 1)) * 100
          : 0;

      updateStats({
        wpm,
        accuracy,
        correctChars,
        incorrectChars,
        correctWords: wordCount.correct,
        incorrectWords: wordCount.incorrect,
      });
    }
  }, [isFinished]);

  const loadNewSnippet = () => {
    const newSnippet = getRandomSnippet(language);
    setSnippet(newSnippet);
    setTypedText('');
    setCurrentCharIndex(0);
    setCorrectChars(0);
    setIncorrectChars(0);
    setWordCount({ correct: 0, incorrect: 0 });
  };

  const handleKeyDown = (e) => {
    if (e.key !== 'F5' && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
    }

    // Don't allow typing if not ready
    if (!isReadyToType && !isRunning) {
      return;
    }

    if (!isRunning) {
      onStart();
      return;
    }

    if (isFinished) return;

    if (e.key === 'Backspace') {
      if (typedText.length > 0) {
        const newTypedText = typedText.slice(0, -1);
        setTypedText(newTypedText);
        processTypedText(newTypedText);
      }
      return;
    }

    if (
        e.key === 'Shift' ||
        e.key === 'Control' ||
        e.key === 'Alt' ||
        e.key === 'Meta' ||
        e.key === 'CapsLock' ||
        e.key === 'Tab' ||
        e.key.startsWith('Arrow') ||
        (e.key.startsWith('F') && e.key.length > 1)
    ) {
      return;
    }

    const newTypedText = typedText + e.key;
    setTypedText(newTypedText);
    processTypedText(newTypedText);
  };

  const processTypedText = (inputValue) => {
    if (inputValue.length <= snippet.code.length) {
      let correctCount = 0;
      let incorrectCount = 0;
      let correctWords = 0;
      let incorrectWords = 0;
      let currentWord = '';
      let isCurrentWordCorrect = true;

      for (let i = 0; i < inputValue.length; i++) {
        if (inputValue[i] === snippet.code[i]) {
          correctCount++;
          currentWord += inputValue[i];
        } else {
          incorrectCount++;
          currentWord += inputValue[i];
          isCurrentWordCorrect = false;
        }

        if (
            inputValue[i] === ' ' ||
            inputValue[i] === '\n' ||
            i === inputValue.length - 1
        ) {
          if (isCurrentWordCorrect) {
            correctWords++;
          } else {
            incorrectWords++;
          }
          currentWord = '';
          isCurrentWordCorrect = true;
        }
      }

      setCorrectChars(correctCount);
      setIncorrectChars(incorrectCount);
      setCurrentCharIndex(inputValue.length);
      setWordCount({
        correct: correctWords,
        incorrect: incorrectWords,
      });

      if (inputValue.length === snippet.code.length) {
        onFinish();
      }
    }
  };

  useEffect(() => {
    if (isRunning && codeContainerRef.current) {
      const cursorElement = codeContainerRef.current.querySelector('.cursor');
      if (cursorElement) {
        const containerHeight = codeContainerRef.current.clientHeight;
        const cursorPosition = cursorElement.offsetTop;
        const scrollPosition = cursorPosition - containerHeight / 2;
        codeContainerRef.current.scrollTop = Math.max(0, scrollPosition);
      }
    }
  }, [currentCharIndex, isRunning]);

  const renderCode = () => {
    if (!snippet) return null;

    const code = snippet.code;
    const characters = [];

    for (let i = 0; i < code.length; i++) {
      let className = 'text-gray-400 dark:text-gray-500';

      if (i < typedText.length) {
        className = typedText[i] === code[i]
            ? 'text-secondary dark:text-accent'
            : 'text-error dark:text-error bg-red-100 dark:bg-red-900/20';
      }

      if (i === currentCharIndex) {
        className += ' border-r-2 border-accent-dark animate-pulse cursor';
      }

      let char = code[i];
      if (char === ' ') {
        char = '\u00A0';
      } else if (char === '\n') {
        characters.push(
            <span key={i} className={className}>
            {'\n'}
              <br />
          </span>
        );
        continue;
      }

      characters.push(
          <span key={i} className={className}>
          {char}
        </span>
      );
    }

    return characters;
  };

  return (
      <div className="w-full max-w-3xl">
        {snippet && (
            <div className="mb-4">
              <h3 className="text-2xl font-semibold mb-2 text-primary">{snippet.title}</h3>
              <div className="text-sm text-accent-dark mb-4">
                Language: <span className="font-medium text-secondary">{language.toUpperCase()}</span>
              </div>
            </div>
        )}

        <div
            ref={codeContainerRef}
            className={`bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6 typing-container
                   ${!isFinished ? 'cursor-text' : ''} 
                   ${isFocused ? 'ring-2 ring-accent' : ''}`}
            tabIndex={isFinished ? -1 : 0}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onClick={() => {
              if (!isRunning && !isFinished) {
                onStart();
              }
              codeContainerRef.current.focus();
            }}
        >
        <pre className="code-font whitespace-pre-wrap">
          {renderCode()}
        </pre>

          {!isRunning && !isFinished && (
              <div className="mt-4 text-accent-dark text-sm">
                Click here or press Start to begin the test
              </div>
          )}
        </div>

        {isFinished && (
            <div className="mt-4 flex justify-center">
              <button
                  onClick={() => {
                    loadNewSnippet();
                    onStart();
                  }}
                  className="btn-primary"
              >
                Try Again
              </button>
            </div>
        )}

        {isRunning && !isFinished && (
            <div className="mt-4 flex justify-between text-sm text-accent-dark">
              <div>
                Accuracy: <span className="font-medium">{((correctChars / Math.max(currentCharIndex, 1)) * 100).toFixed(1)}%</span>
              </div>
              <div>
                Progress: <span className="font-medium">{Math.round((currentCharIndex / snippet.code.length) * 100)}%</span>
              </div>
            </div>
        )}
      </div>
  );
};

export default TypingBox;
