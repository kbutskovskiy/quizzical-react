import { useEffect, useRef, useState } from 'react';
import { fetchQuestions } from '../trivia';
import QuizRound from './QuizRound';
import QuizSetup from './QuizSetup';

export default function Quizzical() {
  const [settings, setSettings] = useState({ category: '', difficulty: '', type: '' });
  const [phase, setPhase] = useState('setup');
  const [items, setItems] = useState([]);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');
  const pending = useRef(null);
  useEffect(() => () => pending.current?.abort(), []);

  function changeSetting(name, value) {
    setSettings((previous) => ({ ...previous, [name]: value }));
    setError('');
  }
  async function start(event) {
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
        problem.name === 'AbortError'
          ? 'The request timed out. Please try again.'
          : problem instanceof TypeError
            ? 'Could not reach Open Trivia DB. Check your connection.'
            : problem.message;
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
        onChange={changeSetting}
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
