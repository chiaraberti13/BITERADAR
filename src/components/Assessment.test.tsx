// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Assessment } from './Assessment';
import { EXERCISES } from '../assessment/catalog';
import { useStore } from '../store';
afterEach(cleanup);
beforeEach(() => {
  localStorage.clear();
  useStore.getState().resetAssessment();
});
describe('Guided assessment', () => {
  it('uses the ecosystem heading and keeps controls outside the intro', () => {
    render(<Assessment lang="it" />);
    const header = screen.getByRole('heading', { level: 1 }).closest('header');
    expect(header?.className).toBe('eco-assessment-head');
    expect(header?.querySelector('.ds-eyebrow')).toBeTruthy();
    expect(header?.querySelector('.ds-lead')).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Progressi' }).closest('header')).toBeNull();
    expect(within(screen.getByRole('article')).getByRole('button', { name: 'Rispondi' }).parentElement?.className).toBe(
      'eco-actions'
    );
  });

  it('keeps the answer while navigating and exposes the complete index', () => {
    render(<Assessment lang="it" />);
    expect(screen.getAllByRole('article')).toHaveLength(1);
    const first = screen.getByRole('article');
    expect(first.querySelectorAll('.eco-assessment-options .eco-assessment-option')).toHaveLength(
      EXERCISES[0]!.options.length
    );
    fireEvent.click(within(first).getAllByRole('radio')[EXERCISES[0]!.answer]!);
    fireEvent.click(within(first).getByRole('button', { name: 'Rispondi' }));
    expect(first.querySelector('.eco-assessment-feedback[data-correct=true] [role=status]')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Successivo' }));
    expect(screen.getAllByRole('article')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Precedente' }));
    expect(within(screen.getByRole('article')).getByRole('status')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Indice completo' }));
    expect(screen.getAllByRole('article')).toHaveLength(EXERCISES.length);
  });
});
