import { useEffect, useRef, useState } from 'react';
import type { Draft, Question, QuestionStatus } from '../types';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const STATUS_LABEL: Record<QuestionStatus, string> = {
  unanswered: 'Unanswered',
  correct: 'Correct',
  wrong: 'Incorrect',
};

interface FlashcardStageProps {
  question: Question;
  number: number;
  total: number;
  draft: Draft;
  statuses: QuestionStatus[];
  onSelect: (index: number) => void;
  onSubmit: () => void;
  onNext: () => void;
  onNavigate: (index: number) => void;
  isLast: boolean;
}

function FlashcardStage({
  question,
  number,
  total,
  draft,
  statuses,
  onSelect,
  onSubmit,
  onNext,
  onNavigate,
  isLast,
}: FlashcardStageProps) {
  const correctCount = question.options.filter(
    (option) => option.isCorrect,
  ).length;
  const isMulti = correctCount > 1;
  const isCorrect =
    draft.answered &&
    draft.selected.length === correctCount &&
    draft.selected.every((index) => question.options[index].isCorrect);
  const correctOptions = question.options.filter((option) => option.isCorrect);
  const correctText = correctOptions.map((option) => option.text).join(', ');
  const wrongPicks = draft.answered
    ? draft.selected.filter((index) => !question.options[index].isCorrect)
    : [];
  const references = question.references ?? [];

  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(number - 1);
  const navRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    const handler = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node))
        setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const openPanel = () => {
    setFocused(number - 1);
    setOpen(true);
    requestAnimationFrame(() => rowRefs.current[number - 1]?.focus());
  };

  const closePanel = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const selectRow = (index: number) => {
    closePanel();
    onNavigate(index);
  };

  const handlePanelKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      closePanel();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const next = Math.min(Math.max(focused + direction, 0), total - 1);
      setFocused(next);
      rowRefs.current[next]?.focus();
    }
  };

  return (
    <section
      className="stage raised rise"
      aria-label={`Question ${number} of ${total}`}
    >
      <div className="stage-top">
        <span className="chip">
          QUESTION {String(number).padStart(2, '0')} /{' '}
          {String(total).padStart(2, '0')}
        </span>
        {question.domain && <span className="chip">{question.domain}</span>}
        {isMulti && !draft.answered && (
          <span className="chip chip--hint">Select {correctCount}</span>
        )}
        <div className="stage-nav">
          <div className="nav-wrap" ref={navRef}>
            <button
              ref={triggerRef}
              type="button"
              className="nav-select"
              onClick={() => (open ? closePanel() : openPanel())}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' && !open) openPanel();
              }}
              aria-haspopup="listbox"
              aria-expanded={open}
              aria-label={`Jump to question — current ${number}`}
            >
              {number}
              <span className="nav-caret" aria-hidden="true">
                ▾
              </span>
            </button>
            {open && (
              <div
                className="nav-panel"
                role="listbox"
                aria-label="Question list"
                onKeyDown={handlePanelKeyDown}
              >
                {statuses.map((status, index) => (
                  <button
                    key={index}
                    ref={(el) => {
                      rowRefs.current[index] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={index === number - 1}
                    aria-label={`Question ${index + 1} — ${STATUS_LABEL[status]}`}
                    className={`nav-item nav-item--${status} ${index === number - 1 ? 'nav-item--current' : ''}`}
                    onClick={() => selectRow(index)}
                  >
                    <span
                      className={`nav-dot nav-dot--${status}`}
                      aria-hidden="true"
                    />
                    <span className="nav-item-num">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div
            className="nav-arrows"
            role="group"
            aria-label="Question navigation"
          >
            <button
              type="button"
              className="nav-arrow"
              onClick={() => onNavigate(number - 2)}
              disabled={number <= 1}
              aria-label="Previous question"
            >
              ←
            </button>
            <button
              type="button"
              className="nav-arrow"
              onClick={() => onNavigate(number)}
              disabled={number >= total}
              aria-label="Next question"
            >
              →
            </button>
          </div>
        </div>
      </div>

      <h2 className="question">{question.prompt}</h2>

      <div className="opt-list" role="group" aria-label="Answer options">
        {question.options.map((option, index) => {
          let stateClass = '';
          if (draft.answered) {
            if (option.isCorrect) stateClass = 'opt--correct';
            else if (draft.selected.includes(index)) stateClass = 'opt--wrong';
          } else if (draft.selected.includes(index)) {
            stateClass = 'opt--selected';
          }
          return (
            <button
              key={index}
              type="button"
              className={`opt ${stateClass}`}
              onClick={() => onSelect(index)}
              disabled={draft.answered}
              aria-pressed={draft.selected.includes(index)}
            >
              <span className="opt-letter" aria-hidden="true">
                {LETTERS[index]}
              </span>
              <span>{option.text}</span>
            </button>
          );
        })}
      </div>

      {!draft.answered && (
        <div className="stage-actions">
          <button
            type="button"
            className="btn btn--accent"
            onClick={onSubmit}
            disabled={draft.selected.length !== correctCount}
          >
            Submit answer
          </button>
        </div>
      )}

      {draft.answered && (
        <>
          <div
            className={`feedback ${isCorrect ? 'feedback--ok' : 'feedback--bad'}`}
            role="status"
          >
            <span
              className={`led ${isCorrect ? '' : 'led--neg'}`}
              aria-hidden="true"
            />
            <div>
              <p className="feedback-title">
                {isCorrect ? 'Correct' : 'Incorrect'}
              </p>
              <p className="feedback-copy">
                {isCorrect ? (
                  question.explanation
                ) : (
                  <>
                    The correct {correctCount > 1 ? 'answers are' : 'answer is'}{' '}
                    <b>{correctText}</b>. {question.explanation}
                  </>
                )}
              </p>
              {wrongPicks.map((index) => {
                const option = question.options[index];
                if (!option.rationale) return null;
                return (
                  <p key={index} className="feedback-rationale">
                    Why <b>{option.text}</b> is wrong: {option.rationale}
                  </p>
                );
              })}
              {references.length > 0 && (
                <p className="feedback-ref">
                  {references.map((url, index) => (
                    <a key={url} href={url} target="_blank" rel="noreferrer">
                      {references.length === 1
                        ? 'Reference'
                        : `Reference ${index + 1}`}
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
  );
}

export default FlashcardStage;
