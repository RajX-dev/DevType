import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '@/App';

describe('DevType Studio integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders typing arena and learning side companion together', () => {
    render(<App />);

    expect(screen.getByText(/^devtype$/)).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByText(/side companion/i)).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^logic$/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^notes$/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^docs$/i })).toBeInTheDocument();
  });

  it('registers first keystroke immediately inside the code canvas', () => {
    render(<App />);

    const canvas = screen.getByRole('textbox');
    fireEvent.keyDown(canvas, { key: 'a' });

    expect(screen.getByText(/1\/\d+ chars/i)).toBeInTheDocument();
  });

  it('toggles between Night and Paper theme cleanly', () => {
    render(<App />);

    const themeButton = screen.getByRole('button', { name: /toggle theme/i });
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    fireEvent.click(themeButton);
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    fireEvent.click(themeButton);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
