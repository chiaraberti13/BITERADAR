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
