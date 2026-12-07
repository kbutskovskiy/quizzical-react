import type { Answers, QuizQuestion } from '../types';
import Credits from './Credits';
import Question from './Question';

type QuizRoundProps = {
  items: QuizQuestion[];
  answers: Answers;
  checked: boolean;
  onAnswer: (question: string, answer: string) => void;
  onCheck: () => void;
  onPlayAgain: () => void;
};

export default function QuizRound({ items, answers, checked, onAnswer, onCheck, onPlayAgain }: QuizRoundProps) {
  const answered = Object.keys(answers).length;
  const score = items.filter((item) => answers[item.question] === item.correct).length;

  return (
    <section className="round quiz">
      <div className="round-head">
        <h1>
          Quizzical<span>.</span>
        </h1>
        <span aria-live="polite">
          {checked ? score + ' / 5 correct' : answered + ' / 5 answered'}
        </span>
      </div>
      {items.map((item) => (
        <Question
          key={item.question}
          item={item}
          selected={answers[item.question]}
          checked={checked}
          onChoose={(text) => onAnswer(item.question, text)}
        />
      ))}
      {checked ? (
        <button className="primary" onClick={onPlayAgain}>
          Play again
        </button>
      ) : (
        <button
          className="primary"
          disabled={answered < items.length}
          onClick={onCheck}
        >
          Check answers
        </button>
      )}
      <Credits />
    </section>
  );
}
