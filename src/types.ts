export interface Option {
  text: string
  isCorrect: boolean
}

export interface Question {
  id: string
  prompt: string
  options: Option[]
  explanation: string
  domain?: string
}

export type Deck = Question[]
