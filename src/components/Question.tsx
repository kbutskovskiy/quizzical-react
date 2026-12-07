import type { QuizQuestion } from '../types';

type QuestionProps = {
  item: QuizQuestion;
  selected: string | undefined;
  checked: boolean;
  onChoose: (answer: string) => void;
};

export default function Question({ item, selected, checked, onChoose }: QuestionProps) {
  return (
    <fieldset className="question">
      <legend>{item.question}</legend>
      <div className="choices">
        {item.options.map((text) => {
          const picked = selected === text;
          let feedback = '';
          if (checked && text === item.correct) feedback = 'Correct';
          else if (checked && picked) feedback = 'Incorrect';
          return (
            <button
              key={text}
              type="button"
              aria-pressed={picked}
              disabled={checked}
              className={'choice ' + feedback.toLowerCase()}
              onClick={() => onChoose(text)}
            >
              {text}
              {feedback && <small>{feedback}</small>}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
