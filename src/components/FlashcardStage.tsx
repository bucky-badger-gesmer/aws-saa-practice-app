import type { Question } from '../types'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

interface FlashcardStageProps {
  question: Question
  number: number
  total: number
  selected: number[]
  answered: boolean
  onSelect: (index: number) => void
  onSubmit: () => void
  onNext: () => void
  isLast: boolean
}

function FlashcardStage({
  question,
  number,
  total,
  selected,
  answered,
  onSelect,
  onSubmit,
  onNext,
  isLast,
}: FlashcardStageProps) {
  const correctCount = question.options.filter((option) => option.isCorrect).length
  const isCorrect =
    answered && selected.length === correctCount && selected.every((index) => question.options[index].isCorrect)
  const correctOptions = question.options.filter((option) => option.isCorrect)
  const correctText = correctOptions.map((option) => option.text).join(', ')
  const wrongPicks = answered ? selected.filter((index) => !question.options[index].isCorrect) : []
  const references = question.references ?? []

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
            else if (selected.includes(index)) stateClass = 'opt--wrong'
          } else if (selected.includes(index)) {
            stateClass = 'opt--selected'
          }
          return (
            <button
              key={index}
              type="button"
              className={`opt ${stateClass}`}
              onClick={() => onSelect(index)}
              disabled={answered}
              aria-pressed={selected.includes(index)}
            >
              <span className="opt-letter" aria-hidden="true">
                {LETTERS[index]}
              </span>
              <span>{option.text}</span>
            </button>
          )
        })}
      </div>

      {!answered && (
        <div className="stage-actions">
          <button
            type="button"
            className="btn btn--accent"
            onClick={onSubmit}
            disabled={selected.length === 0}
          >
            Submit answer
          </button>
        </div>
      )}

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
                    The correct {correctCount > 1 ? 'answers are' : 'answer is'} <b>{correctText}</b>.{' '}
                    {question.explanation}
                  </>
                )}
              </p>
              {wrongPicks.map((index) => {
                const option = question.options[index]
                if (!option.rationale) return null
                return (
                  <p key={index} className="feedback-rationale">
                    Why <b>{option.text}</b> is wrong: {option.rationale}
                  </p>
                )
              })}
              {references.length > 0 && (
                <p className="feedback-ref">
                  {references.map((url, index) => (
                    <a key={url} href={url} target="_blank" rel="noreferrer">
                      {references.length === 1 ? 'Reference' : `Reference ${index + 1}`}
                    </a>
                  ))}
                </p>
              )}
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
