import type { FormEvent } from 'react';
import type { Answers, QuizQuestion, QuizSettings } from '../types';
import { useEffect, useRef, useState } from 'react';
import { fetchQuestions } from '../trivia';
import QuizRound from './QuizRound';
import QuizSetup from './QuizSetup';

type Phase = 'setup' | 'loading' | 'playing' | 'checked';

export default function Quizzical() {
  const [settings, setSettings] = useState<QuizSettings>({ category: '', difficulty: '', type: '' });
  const [phase, setPhase] = useState<Phase>('setup');
  const [items, setItems] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Answers>({});
  const [error, setError] = useState('');
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);

  function changeSettings(next: QuizSettings) {
    setSettings(next);
    setError('');
  }
  async function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setError('');
    setPhase('loading');
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const round = await fetchQuestions(settings, controller.signal);
      setItems(round);
      setAnswers({});
      setPhase('playing');
    } catch (problem) {
      const message =
        problem instanceof Error && problem.name === 'AbortError'
          ? 'The request timed out. Please try again.'
          : problem instanceof TypeError
            ? 'Could not reach Open Trivia DB. Check your connection.'
            : problem instanceof Error
              ? problem.message
              : 'Could not start the quiz. Please try again.';
      setError(message);
      setPhase('setup');
    } finally {
      clearTimeout(timeout);
      pending.current = null;
    }
  }

  if (phase === 'setup' || phase === 'loading') {
    return (
      <QuizSetup
        settings={settings}
        loading={phase === 'loading'}
        error={error}
        onChange={changeSettings}
        onStart={start}
      />
    );
  }

  return (
    <QuizRound
      items={items}
      answers={answers}
      checked={phase === 'checked'}
      onAnswer={(question, text) => setAnswers((previous) => ({ ...previous, [question]: text }))}
      onCheck={() => setPhase('checked')}
      onPlayAgain={() => setPhase('setup')}
    />
  );
}
