// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useStore } from '../store';
import { applyInitialTheme, useEffectiveTheme } from './theme';

afterEach(() => {
  useStore.setState({ theme: null });
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.theme;
  document.documentElement.style.removeProperty('color-scheme');
  document.head.querySelector('meta[name="theme-color"]')?.remove();
});

it('follows changes to the system preference until a visitor chooses a theme', () => {
  const preference = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal('matchMedia', () => preference);
  const remove = vi.spyOn(preference, 'removeEventListener');
  const hook = renderHook(useEffectiveTheme);
  expect(hook.result.current).toBe('light');
  act(() => {
    preference.matches = true;
    preference.dispatchEvent(new Event('change'));
  });
  expect(hook.result.current).toBe('dark');
  act(() => useStore.setState({ theme: 'light' }));
  expect(hook.result.current).toBe('light');
  hook.unmount();
  expect(remove).toHaveBeenCalledWith('change', expect.any(Function));
});

it('sets document and browser colours at initial render, including without media queries', () => {
  const meta = document.createElement('meta');
  meta.name = 'theme-color';
  document.head.append(meta);
  vi.stubGlobal('matchMedia', undefined);
  applyInitialTheme();
  expect(document.documentElement.dataset.theme).toBe('light');
  expect(meta.content).toBe('#f5f7fa');
  useStore.setState({ theme: 'dark' });
  applyInitialTheme();
  expect(document.documentElement.style.colorScheme).toBe('dark');
  expect(meta.content).toBe('#0b1220');
});
