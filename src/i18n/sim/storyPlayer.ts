import { bi } from '../../types';

export const STORY_PLAYER_TEXT = {
  'current-step': bi('Passo', 'Step'),
  history: bi('Cronologia delle decisioni', 'Decision history'),
  'you-chose': bi('Hai scelto', 'You chose'),
  'end-of-the-story': bi('Fine del seguito', 'End of the story')
} as const;
