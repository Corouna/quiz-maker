export type Quiz = {
  id: string
  title: string
  description: string
  questions: Question[]
}

export type Question = {
  id: string
  type: 'mcq' | 'short'
  prompt: string
  options?: string[]
}