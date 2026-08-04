import { useState, type CSSProperties } from 'react'
import { deck } from './data/deck'
import type { Question } from './types'
import FlashcardStage from './components/FlashcardStage'

type DeckMode = 'ordered' | 'shuffled'

function shuffle(items: Question[]): Question[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function App() {
  const [mode, setMode] = useState<DeckMode>('ordered')
  const [questions, setQuestions] = useState<Question[]>(deck)
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<number[]>([])
  const [answered, setAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [finished, setFinished] = useState(false)

  const question = questions[current]
  const correctCount = question.options.filter((option) => option.isCorrect).length
  const isMulti = correctCount > 1
  const answeredCount = Math.min(current + (answered ? 1 : 0), questions.length)
  const progress = (answeredCount / questions.length) * 100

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
    if (current + 1 < questions.length) {
      setCurrent((value) => value + 1)
      setSelected([])
      setAnswered(false)
    } else {
      setFinished(true)
    }
  }

  const resetSession = () => {
    setCurrent(0)
    setSelected([])
    setAnswered(false)
    setScore(0)
    setStreak(0)
    setBestStreak(0)
    setFinished(false)
  }

  const handleModeChange = (nextMode: DeckMode) => {
    if (nextMode === mode) return
    setMode(nextMode)
    setQuestions(nextMode === 'shuffled' ? shuffle(deck) : deck)
    resetSession()
  }

  const handleRestart = () => {
    if (mode === 'shuffled') setQuestions(shuffle(deck))
    resetSession()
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
          <p className="study-link">
            <a
              href="https://www.cloudpathacademy.com/docs/aws/saa-c03/AWS-Solutions-Architect-Associate-SAA-C03-Domain1"
              target="_blank"
              rel="noreferrer"
            >
              Study guide: SAA-C03 Domain 1
            </a>
          </p>
        </div>
        <div className="header-stats rise">
          <div className="pill-row">
            <div className="mode-toggle raised" role="group" aria-label="Question order">
              <button
                type="button"
                className={`mode-btn ${mode === 'ordered' ? 'mode-btn--on' : ''}`}
                onClick={() => handleModeChange('ordered')}
                aria-pressed={mode === 'ordered'}
              >
                In order
              </button>
              <button
                type="button"
                className={`mode-btn ${mode === 'shuffled' ? 'mode-btn--on' : ''}`}
                onClick={() => handleModeChange('shuffled')}
                aria-pressed={mode === 'shuffled'}
              >
                Shuffle
              </button>
            </div>
            <span className="status-pill raised">
              <span className="led" aria-hidden="true" />
              Score <b>
                {score} / {questions.length}
              </b>
            </span>
            <span className="status-pill raised">
              <span className="led led--neg" aria-hidden="true" />
              Streak <b>{streak}</b>
            </span>
          </div>
            <div className="progress-row">
              <div className="track" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answeredCount} aria-label="Deck progress">
                <div className="fill" style={{ '--w': `${progress}%` } as CSSProperties} />
              </div>
              <span className="progress-num">
                {answeredCount}/{questions.length}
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
              Best streak {bestStreak} · {score}/{questions.length} correct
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
            total={questions.length}
            selected={selected}
            answered={answered}
            onSelect={handleSelect}
            onSubmit={handleSubmit}
            onNext={handleNext}
            isLast={current + 1 === questions.length}
          />
        )}
      </main>

      <footer className="app-footer">
        Session score only
      </footer>
    </div>
  )
}

export default App
