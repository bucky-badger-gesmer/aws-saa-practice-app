import { useState, type CSSProperties } from 'react';
import { deck } from './data/deck';
import type { Draft, Question, QuestionStatus } from './types';
import FlashcardStage from './components/FlashcardStage';

type DeckMode = 'ordered' | 'shuffled';

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareDeck(mode: DeckMode, shuffleAnswers: boolean): Question[] {
  const ordered = mode === 'shuffled' ? shuffle(deck) : deck;
  if (!shuffleAnswers) return ordered;
  return ordered.map((question) => ({
    ...question,
    options: shuffle(question.options),
  }));
}

function isCorrectPick(question: Question, selected: number[]): boolean {
  const correctCount = question.options.filter(
    (option) => option.isCorrect,
  ).length;
  return (
    selected.length === correctCount &&
    selected.every((index) => question.options[index].isCorrect)
  );
}

function App() {
  const [mode, setMode] = useState<DeckMode>('ordered');
  const [shuffleAnswers, setShuffleAnswers] = useState(false);
  const [questions, setQuestions] = useState<Question[]>(deck);
  const [current, setCurrent] = useState(0);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = questions[current];
  const draft = drafts[current] ?? { selected: [], answered: false };
  const correctCount = question.options.filter(
    (option) => option.isCorrect,
  ).length;
  const isMulti = correctCount > 1;
  const answeredCount = Object.values(drafts).filter(
    (item) => item.answered,
  ).length;
  const progress = (answeredCount / questions.length) * 100;
  const score = Object.entries(drafts).filter(
    ([index, item]) =>
      item.answered && isCorrectPick(questions[Number(index)], item.selected),
  ).length;
  const statuses: QuestionStatus[] = questions.map((q, index) => {
    const item = drafts[index];
    if (!item?.answered) return 'unanswered';
    return isCorrectPick(q, item.selected) ? 'correct' : 'wrong';
  });

  const handleSelect = (index: number) => {
    if (draft.answered) return;
    if (isMulti) {
      const next = draft.selected.includes(index)
        ? draft.selected.filter((item) => item !== index)
        : draft.selected.length >= correctCount
          ? draft.selected
          : [...draft.selected, index];
      setDrafts((prev) => ({
        ...prev,
        [current]: { selected: next, answered: false },
      }));
    } else {
      setDrafts((prev) => ({
        ...prev,
        [current]: { selected: [index], answered: false },
      }));
    }
  };

  const handleSubmit = () => {
    if (draft.answered || draft.selected.length !== correctCount) return;
    setDrafts((prev) => ({
      ...prev,
      [current]: { ...prev[current]!, answered: true },
    }));
    if (isCorrectPick(question, draft.selected)) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((value) => Math.max(value, nextStreak));
    } else {
      setStreak(0);
    }
  };

  const goTo = (index: number) => {
    if (index < 0 || index >= questions.length || index === current) return;
    setCurrent(index);
  };

  const handleNext = () => {
    if (current + 1 < questions.length) {
      setCurrent((value) => value + 1);
    } else {
      setFinished(true);
    }
  };

  const resetSession = () => {
    setCurrent(0);
    setDrafts({});
    setStreak(0);
    setBestStreak(0);
    setFinished(false);
  };

  const handleModeChange = (nextMode: DeckMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setQuestions(prepareDeck(nextMode, shuffleAnswers));
    resetSession();
  };

  const handleAnswerModeChange = (nextShuffle: boolean) => {
    if (nextShuffle === shuffleAnswers) return;
    setShuffleAnswers(nextShuffle);
    setQuestions(prepareDeck(mode, nextShuffle));
    resetSession();
  };

  const handleRestart = () => {
    setQuestions(prepareDeck(mode, shuffleAnswers));
    resetSession();
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-copy rise">
          <p className="eyebrow">AWS SAA Practice</p>
          <h1>Flashcard drills</h1>
          <p className="sub">
            Work through multiple-choice questions at your own pace. Select your
            answer, hit submit, and review the explanation.
          </p>
          <p className="study-link">
            <a
              href="https://www.cloudpathacademy.com/docs/aws/saa-c03/AWS-Solutions-Architect-Associate-SAA-C03-Domain1"
              target="_blank"
              rel="noreferrer"
            >
              Study guide: SAA-C03 Domain 1
            </a>
            <span className="study-sep" aria-hidden="true">
              ·
            </span>
            <a href="https://open-exam-prep.com/practice/aws-solutions-architect" target="_blank" rel="noreferrer">
              Open Exam Prep practice
            </a>
          </p>
        </div>
        <div className="header-stats rise">
          <div className="pill-row">
            <div
              className="mode-toggle raised"
              role="group"
              aria-label="Question order"
            >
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
            <div
              className="mode-toggle raised"
              role="group"
              aria-label="Answer order"
            >
              <button
                type="button"
                className={`mode-btn ${!shuffleAnswers ? 'mode-btn--on' : ''}`}
                onClick={() => handleAnswerModeChange(false)}
                aria-pressed={!shuffleAnswers}
              >
                Answers as written
              </button>
              <button
                type="button"
                className={`mode-btn ${shuffleAnswers ? 'mode-btn--on' : ''}`}
                onClick={() => handleAnswerModeChange(true)}
                aria-pressed={shuffleAnswers}
              >
                Shuffle answers
              </button>
            </div>
            <span className="status-pill raised">
              <span className="led" aria-hidden="true" />
              Score{' '}
              <b>
                {score} / {questions.length}
              </b>
            </span>
            <span className="status-pill raised">
              <span className="led led--neg" aria-hidden="true" />
              Streak <b>{streak}</b>
            </span>
          </div>
          <div className="progress-row">
            <div
              className="track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={questions.length}
              aria-valuenow={answeredCount}
              aria-label="Deck progress"
            >
              <div
                className="fill"
                style={{ '--w': `${progress}%` } as CSSProperties}
              />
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
            draft={draft}
            statuses={statuses}
            onSelect={handleSelect}
            onSubmit={handleSubmit}
            onNext={handleNext}
            onNavigate={goTo}
            isLast={current + 1 === questions.length}
          />
        )}
      </main>

      <footer className="app-footer">Session score only</footer>
    </div>
  );
}

export default App;
