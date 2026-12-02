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

    expect(screen.getByText(/1\/\d+/)).toBeInTheDocument();
    expect(screen.getByText(/0 wpm ·/i)).toBeInTheDocument();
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

  it('preserves active side-panel tab when toggling panel visibility', () => {
    render(<App />);

    const docsTab = screen.getByRole('tab', { name: /^docs$/i });
    fireEvent.mouseDown(docsTab);
    fireEvent.click(docsTab);
    expect(docsTab).toHaveAttribute('data-state', 'active');

    const togglePanelBtn = screen.getByRole('button', {
      name: /toggle logic and resources panel/i,
    });
    fireEvent.click(togglePanelBtn);
    expect(screen.queryByRole('tab', { name: /^docs$/i })).not.toBeInTheDocument();

    fireEvent.click(togglePanelBtn);
    expect(screen.getByRole('tab', { name: /^docs$/i })).toHaveAttribute(
      'data-state',
      'active'
    );
  });

  it('opens Run History dialog from the header', () => {
    render(<App />);

    const historyBtn = screen.getByRole('button', { name: /open run history/i });
    fireEvent.click(historyBtn);

    expect(screen.getByText(/run history \/\/ local telemetry/i)).toBeInTheDocument();
    expect(screen.getByText(/best wpm/i)).toBeInTheDocument();
  });
});
