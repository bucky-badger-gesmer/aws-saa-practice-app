import { useState, type CSSProperties } from 'react'
import { deck } from './data/deck'
import FlashcardStage from './components/FlashcardStage'

function App() {
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<number[]>([])
  const [answered, setAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [finished, setFinished] = useState(false)

  const question = deck[current]
  const correctCount = question.options.filter((option) => option.isCorrect).length
  const isMulti = correctCount > 1
  const answeredCount = Math.min(current + (answered ? 1 : 0), deck.length)
  const progress = (answeredCount / deck.length) * 100

  const grade = (picks: number[]) => {
    const correct = picks.length === correctCount && picks.every((index) => question.options[index].isCorrect)
    if (correct) {
      setScore((value) => value + 1)
      const nextStreak = streak + 1
      setStreak(nextStreak)
      setBestStreak((value) => Math.max(value, nextStreak))
    } else {
      setStreak(0)
    }
  }

  const handleSelect = (index: number) => {
    if (answered) return
    if (isMulti) {
      setSelected((prev) =>
        prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index],
      )
    } else {
      setSelected([index])
    }
  }

  const handleSubmit = () => {
    if (selected.length === 0 || answered) return
    setAnswered(true)
    grade(selected)
  }

  const handleNext = () => {
    if (current + 1 < deck.length) {
      setCurrent((value) => value + 1)
      setSelected([])
      setAnswered(false)
    } else {
      setFinished(true)
    }
  }

  const handleRestart = () => {
    setCurrent(0)
    setSelected([])
    setAnswered(false)
    setScore(0)
    setStreak(0)
    setBestStreak(0)
    setFinished(false)
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-copy rise">
          <p className="eyebrow">AWS SAA Practice</p>
          <h1>Flashcard drills</h1>
          <p className="sub">
            Work through multiple-choice questions at your own pace. Select your answer, hit
            submit, and review the explanation.
          </p>
        </div>
        <div className="header-stats rise">
          <div className="pill-row">
            <span className="status-pill raised">
              <span className="led" aria-hidden="true" />
              Score <b>
                {score} / {deck.length}
              </b>
            </span>
            <span className="status-pill raised">
              <span className="led led--neg" aria-hidden="true" />
              Streak <b>{streak}</b>
            </span>
          </div>
          <div className="progress-row">
            <div className="track" role="progressbar" aria-valuemin={0} aria-valuemax={deck.length} aria-valuenow={answeredCount} aria-label="Deck progress">
              <div className="fill" style={{ '--w': `${progress}%` } as CSSProperties} />
            </div>
            <span className="progress-num">
              {answeredCount}/{deck.length}
            </span>
          </div>
        </div>
      </header>

      <main>
        {finished ? (
          <section className="end-panel raised rise">
            <p className="eyebrow">Session complete</p>
            <p className="stat-value">Final score</p>
            <p className="end-score">{score}</p>
            <p className="end-streak">
              Best streak {bestStreak} · {score}/{deck.length} correct
            </p>
            <div className="end-actions">
              <button type="button" className="btn" onClick={handleRestart}>
                Run it back
              </button>
            </div>
          </section>
        ) : (
          <FlashcardStage
            key={question.id}
            question={question}
            number={current + 1}
            total={deck.length}
            selected={selected}
            answered={answered}
            onSelect={handleSelect}
            onSubmit={handleSubmit}
            onNext={handleNext}
            isLast={current + 1 === deck.length}
          />
        )}
      </main>

      <footer className="app-footer">
        Session score only · Neumorphism scaffold
      </footer>
    </div>
  )
}

export default App
