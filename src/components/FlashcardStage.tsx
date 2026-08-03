import type { Question } from '../types'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

interface FlashcardStageProps {
  question: Question
  number: number
  total: number
  selected: number | null
  onSelect: (index: number) => void
  onNext: () => void
  isLast: boolean
}

function FlashcardStage({
  question,
  number,
  total,
  selected,
  onSelect,
  onNext,
  isLast,
}: FlashcardStageProps) {
  const answered = selected !== null
  const isCorrect = answered ? question.options[selected].isCorrect : false
  const correctIndex = question.options.findIndex((option) => option.isCorrect)
  const correctText = question.options[correctIndex].text

  return (
    <section className="stage raised rise" aria-label={`Question ${number} of ${total}`}>
      <div className="stage-top">
        <span className="chip">
          QUESTION {String(number).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        {question.domain && <span className="chip">{question.domain}</span>}
      </div>

      <h2 className="question">{question.prompt}</h2>

      <div className="opt-list" role="group" aria-label="Answer options">
        {question.options.map((option, index) => {
          let stateClass = ''
          if (answered) {
            if (option.isCorrect) stateClass = 'opt--correct'
            else if (index === selected) stateClass = 'opt--wrong'
          }
          return (
            <button
              key={index}
              type="button"
              className={`opt ${stateClass}`}
              onClick={() => onSelect(index)}
              disabled={answered}
            >
              <span className="opt-letter" aria-hidden="true">
                {LETTERS[index]}
              </span>
              <span>{option.text}</span>
            </button>
          )
        })}
      </div>

      {answered && (
        <>
          <div className={`feedback ${isCorrect ? 'feedback--ok' : 'feedback--bad'}`} role="status">
            <span className={`led ${isCorrect ? '' : 'led--neg'}`} aria-hidden="true" />
            <div>
              <p className="feedback-title">{isCorrect ? 'Correct' : 'Incorrect'}</p>
              <p className="feedback-copy">
                {isCorrect ? (
                  question.explanation
                ) : (
                  <>
                    The correct answer is <b>{correctText}</b>. {question.explanation}
                  </>
                )}
              </p>
            </div>
          </div>
          <div className="stage-actions">
            <button type="button" className="btn btn--accent" onClick={onNext}>
              {isLast ? 'See results' : 'Next question'}
            </button>
          </div>
        </>
      )}
    </section>
  )
}

export default FlashcardStage
