import type { Localized } from '../types';

export type ChatChannel = 'sms' | 'whatsapp' | 'messenger' | 'telegram';

export interface ChatMessage {
  from: 'them' | 'me';
  text: Localized;
  time: string;
  /** Link written in the message. Rendered as plain text, never as an anchor. */
  link?: { href: string; short?: boolean };
  /** Voice note with a simulated transcript (no audio is played). */
  voice?: { length: string; transcript: Localized };
}

export interface ChatContent {
  channel: ChatChannel;
  sender: {
    name: Localized;
    number: string;
    saved: boolean;
    /** What the contact-info screen shows, one line each. */
    facts: Localized[];
  };
  group?: { name: Localized; members: number };
  day: Localized;
  messages: ChatMessage[];
  /** What happens, in plain words, if the person replies in this conversation. */
  replyNote: Localized;
  /** What the user knows outside the chat window. */
  context: Localized;
}
