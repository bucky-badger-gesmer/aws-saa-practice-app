export interface Option {
  text: string;
  isCorrect: boolean;
  rationale?: string;
}

export interface Question {
  id: string;
  domain: string;
  prompt: string;
  options: Option[];
  explanation: string;
  references?: string[];
  multiSelect?: boolean;
}

export type Deck = Question[];

export interface Draft {
  selected: number[];
  answered: boolean;
}

export type QuestionStatus = 'unanswered' | 'correct' | 'wrong';
