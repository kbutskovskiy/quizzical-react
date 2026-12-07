import type { QuizQuestion, QuizSettings } from './types';

function shuffle(items: string[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readQuestion(item: unknown): QuizQuestion {
  if (!isObject(item) ||
      typeof item.question !== 'string' || typeof item.correct_answer !== 'string' ||
      (item.type !== 'boolean' && item.type !== 'multiple') ||
      !Array.isArray(item.incorrect_answers) ||
      !item.incorrect_answers.every((answer: unknown) => typeof answer === 'string')) {
    throw new Error('Could not read a question. Please try again.');
  }

  const correct = decodeURIComponent(item.correct_answer);
  const wrong = item.incorrect_answers.map(decodeURIComponent);
  return {
    question: decodeURIComponent(item.question),
    correct,
    options: item.type === 'boolean' ? ['True', 'False'] : shuffle([correct, ...wrong]),
  };
}

export async function fetchQuestions(options: QuizSettings, signal: AbortSignal): Promise<QuizQuestion[]> {
  const params = new URLSearchParams({ amount: '5', encode: 'url3986' });
  for (const [key, value] of Object.entries(options)) {
    if (value) params.set(key, value);
  }
  const response = await fetch('https://opentdb.com/api.php?' + params, { signal });
  const slowDown = 'Too many requests. Wait five seconds, then try again.';
  if (response.status === 429) throw new Error(slowDown);
  if (!response.ok) throw new Error('The question service is unavailable. Try again.');
  const data: unknown = await response.json();
  if (!isObject(data)) throw new Error('Could not read the quiz. Please try again.');
  if (data.response_code === 5) throw new Error(slowDown);
  if (data.response_code === 1)
    throw new Error('Too few questions match. Try a broader category or difficulty.');
  if (data.response_code !== 0 || !Array.isArray(data.results) || data.results.length !== 5) {
    throw new Error('Could not load a full round. Please try again.');
  }
  return data.results.map(readQuestion);
}
