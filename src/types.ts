export interface Option {
  text: string
  isCorrect: boolean
  rationale?: string
}

export interface Question {
  id: string
  domain: string
  prompt: string
  options: Option[]
  explanation: string
  references?: string[]
  multiSelect?: boolean
}

export type Deck = Question[]
