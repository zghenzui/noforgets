import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type {
  LocalDate,
  SaveRoutineInput,
  Schedule,
  Weekday,
} from '../../domain/routines/types';
import {
  ROUTINE_TITLE_LIMIT,
  countGraphemes,
  validateRoutineTitle,
} from '../../domain/routines/title';
import {
  orderedWeekdays,
  schedulePreview,
  weekdayLabel,
} from '../../domain/routines/schedulePresentation';
import { validateSchedule } from '../../domain/routines/saveRoutine';
import { StorageError } from '../../data/storageError';

export function RoutineForm({
  initial,
  submitLabel = 'Save routine',
  onSave,
  onCancel,
}: {
  initial: SaveRoutineInput;
  submitLabel?: string;
  onSave: (value: SaveRoutineInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial.title);
  const [kind, setKind] = useState(initial.schedule.kind);
  const [startLocalDate, setStart] = useState(initial.schedule.startLocalDate);
  const [weekdays, setWeekdays] = useState<readonly Weekday[]>(
    initial.schedule.kind === 'weekdays' ? initial.schedule.weekdays : [],
  );
  const [intervalDays, setInterval] = useState(
    initial.schedule.kind === 'interval'
      ? String(initial.schedule.intervalDays)
      : '2',
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const wasConfirming = useRef(false);
  useEffect(() => {
    if (confirmingCancel) wasConfirming.current = true;
    else if (wasConfirming.current) cancelRef.current?.focus();
  }, [confirmingCancel]);
  const schedule = useMemo(
    () =>
      kind === 'daily'
        ? { kind, startLocalDate }
        : kind === 'weekdays'
          ? { kind, startLocalDate, weekdays }
          : { kind, startLocalDate, intervalDays: Number(intervalDays) },
    [kind, startLocalDate, weekdays, intervalDays],
  );
  const validation =
    validateRoutineTitle(title) ??
    validateSchedule(schedule as SaveRoutineInput['schedule']);
  const dirty =
    title !== initial.title ||
    kind !== initial.schedule.kind ||
    startLocalDate !== initial.schedule.startLocalDate ||
    (kind === 'weekdays' &&
      JSON.stringify(weekdays) !==
        JSON.stringify(
          initial.schedule.kind === 'weekdays' ? initial.schedule.weekdays : [],
        )) ||
    (kind === 'interval' &&
      intervalDays !==
        String(
          initial.schedule.kind === 'interval'
            ? initial.schedule.intervalDays
            : 2,
        ));
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('noforgets:dirty', { detail: dirty }));
    return () => {
      window.dispatchEvent(
        new CustomEvent('noforgets:dirty', { detail: false }),
      );
    };
  }, [dirty]);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (validation || saving) return;
    setSaving(true);
    setError(undefined);
    try {
      await onSave({
        title,
        schedule: schedule as SaveRoutineInput['schedule'],
      });
    } catch (caught) {
      setError(
        caught instanceof StorageError && caught.code === 'quota-exceeded'
          ? 'Browser storage is full. Free some space, then try again.'
          : 'We couldn’t save these changes. Your entries are still here.',
      );
      setSaving(false);
    }
  };
  const toggle = (day: Weekday) =>
    setWeekdays((value) =>
      value.includes(day)
        ? value.filter((item) => item !== day)
        : [...value, day],
    );
  return (
    <form className="routine-form" onSubmit={submit} noValidate>
      {error && (
        <div className="form-alert" role="alert">
          {error}
        </div>
      )}
      <div className="field">
        <div className="field-label-row">
          <label htmlFor="routine-title">Routine name</label>
          <span>
            {countGraphemes(title)}/{ROUTINE_TITLE_LIMIT}
          </span>
        </div>
        <input
          id="routine-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          autoComplete="off"
          placeholder="Water the plants"
          aria-invalid={Boolean(validateRoutineTitle(title))}
        />
        <div className="field-support">
          Up to {ROUTINE_TITLE_LIMIT} characters.
        </div>
      </div>
      <fieldset className="choice-field">
        <legend>Repeats</legend>
        <label>
          <input
            type="radio"
            name="kind"
            checked={kind === 'daily'}
            onChange={() => setKind('daily')}
          />{' '}
          Daily
        </label>
        <label>
          <input
            type="radio"
            name="kind"
            checked={kind === 'weekdays'}
            onChange={() => setKind('weekdays')}
          />{' '}
          Selected weekdays
        </label>
        <label>
          <input
            type="radio"
            name="kind"
            checked={kind === 'interval'}
            onChange={() => setKind('interval')}
          />{' '}
          Every N days
        </label>
      </fieldset>
      {kind === 'weekdays' && (
        <fieldset className="weekday-field">
          <legend>Weekdays</legend>
          <div className="weekday-grid">
            {orderedWeekdays().map((day) => (
              <label key={day}>
                <input
                  type="checkbox"
                  checked={weekdays.includes(day)}
                  onChange={() => toggle(day)}
                />
                <span>{weekdayLabel(day)}</span>
              </label>
            ))}
          </div>
          {weekdays.length === 0 && (
            <p className="field-error">Choose at least one weekday.</p>
          )}
        </fieldset>
      )}
      {kind === 'interval' && (
        <div className="field">
          <label htmlFor="interval-days">Number of days</label>
          <input
            id="interval-days"
            type="number"
            min="2"
            max="365"
            step="1"
            inputMode="numeric"
            value={intervalDays}
            onChange={(event) => setInterval(event.target.value)}
          />
        </div>
      )}
      <div className="field">
        <label htmlFor="start-date">Start date</label>
        <input
          id="start-date"
          type="date"
          value={startLocalDate}
          onChange={(event) => setStart(event.target.value as LocalDate)}
        />
        <span className="field-support">This date anchors the schedule.</span>
      </div>
      {!validation && (
        <p className="recurrence-preview" aria-live="polite">
          {schedulePreview(
            schedule as Omit<Schedule, 'routineId' | 'timeZone'>,
          )}
        </p>
      )}
      <div className="form-actions">
        <button
          className="button button--primary"
          disabled={Boolean(validation) || saving}
        >
          {saving ? 'Saving…' : submitLabel}
        </button>
        <button
          ref={cancelRef}
          className="button button--quiet"
          type="button"
          onClick={() => (dirty ? setConfirmingCancel(true) : onCancel())}
          disabled={saving}
        >
          Cancel
        </button>
      </div>
      {confirmingCancel && (
        <div className="dialog-backdrop">
          <section
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="discard-title"
          >
            <h2 id="discard-title">Discard this routine?</h2>
            <p>Your changes haven’t been saved.</p>
            <div className="dialog-actions">
              <button
                type="button"
                className="button button--secondary"
                autoFocus
                onClick={() => setConfirmingCancel(false)}
              >
                Keep editing
              </button>
              <button
                type="button"
                className="button button--danger"
                onClick={onCancel}
              >
                Discard changes
              </button>
            </div>
          </section>
        </div>
      )}
    </form>
  );
}
