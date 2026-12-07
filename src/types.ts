export type QuizSettings = {
  category: string;
  difficulty: '' | 'easy' | 'medium' | 'hard';
  type: '' | 'multiple' | 'boolean';
};

export type QuizQuestion = {
  question: string;
  correct: string;
  options: string[];
};

export type Answers = Partial<Record<string, string>>;
