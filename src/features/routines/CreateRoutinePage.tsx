import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useRoutines } from '../../application/RoutineProvider';
import { StorageError } from '../../data/storageError';
import {
  ROUTINE_TITLE_LIMIT,
  countGraphemes,
  validateRoutineTitle,
} from '../../domain/routines/title';
import { useDocumentTitle } from '../../app/useDocumentTitle';

const formSchema = z.object({
  title: z.string().superRefine((value, context) => {
    const message = validateRoutineTitle(value);
    if (message) context.addIssue({ code: 'custom', message });
  }),
});
type FormValues = z.infer<typeof formSchema>;

function storageMessage(error: unknown): string {
  if (error instanceof StorageError && error.code === 'quota-exceeded') {
    return 'Browser storage is full. Free some space, then try again.';
  }
  if (error instanceof StorageError && error.code === 'blocked-upgrade') {
    return 'NoForgets is open in another tab. Close or refresh the other tab, then try again.';
  }
  return 'Your changes are still here. Check that this browser allows local storage, then try again.';
}

export default function CreateRoutinePage() {
  useDocumentTitle('Create a routine');
  const navigate = useNavigate();
  const { createDaily } = useRoutines();
  const [saveError, setSaveError] = useState<string>();
  const [showDiscard, setShowDiscard] = useState(false);
  const keepEditingRef = useRef<HTMLButtonElement>(null);
  const discardRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const discardWasOpen = useRef(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty, isSubmitting, isValid },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    defaultValues: { title: '' },
  });
  const title = useWatch({ control, name: 'title' });

  useEffect(() => {
    if (!isDirty || isSubmitting) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty, isSubmitting]);

  useEffect(() => {
    if (showDiscard) {
      discardWasOpen.current = true;
      keepEditingRef.current?.focus();
    } else if (discardWasOpen.current) {
      cancelRef.current?.focus();
    }
  }, [showDiscard]);

  const handleDialogKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setShowDiscard(false);
    }
    if (event.key === 'Tab') {
      const movingBackward = event.shiftKey;
      if (!movingBackward && document.activeElement === discardRef.current) {
        event.preventDefault();
        keepEditingRef.current?.focus();
      } else if (
        movingBackward &&
        document.activeElement === keepEditingRef.current
      ) {
        event.preventDefault();
        discardRef.current?.focus();
      }
    }
  };

  const save = handleSubmit(async ({ title: value }) => {
    if (isSubmitting) return;
    setSaveError(undefined);
    try {
      await createDaily(value);
      navigate('/today', {
        replace: true,
        state: { notice: 'Routine created.' },
      });
    } catch (error) {
      setSaveError(storageMessage(error));
    }
  });

  const cancel = () => {
    if (isDirty) setShowDiscard(true);
    else navigate('/today');
  };

  const today = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <main className="content-page" id="main-content">
      <header className="page-heading page-heading--compact">
        <p className="eyebrow">New routine</p>
        <h1>Create a routine</h1>
        <p>What would you like to remember each day?</p>
      </header>
      <form className="routine-form" onSubmit={save} noValidate>
        {saveError && (
          <div className="form-alert" role="alert">
            <strong>We couldn’t save this routine</strong>
            <p>{saveError}</p>
          </div>
        )}
        <div className="field">
          <div className="field-label-row">
            <label htmlFor="routine-title">Routine name</label>
            <span aria-hidden="true">
              {countGraphemes(title)}/{ROUTINE_TITLE_LIMIT}
            </span>
          </div>
          <input
            id="routine-title"
            type="text"
            autoComplete="off"
            placeholder="Water the plants"
            aria-describedby={`routine-title-help${errors.title ? ' routine-title-error' : ''}`}
            aria-invalid={Boolean(errors.title)}
            {...register('title')}
          />
          <div className="field-support">
            <span id="routine-title-help">
              Up to {ROUTINE_TITLE_LIMIT} characters.
            </span>
            {errors.title && (
              <span className="field-error" id="routine-title-error">
                {errors.title.message}
              </span>
            )}
          </div>
        </div>
        <dl className="schedule-summary">
          <div>
            <dt>Repeats</dt>
            <dd>Every day</dd>
          </div>
          <div>
            <dt>Starts</dt>
            <dd>Today, {today}</dd>
          </div>
        </dl>
        <div className="form-actions">
          <button
            className="button button--primary"
            type="submit"
            disabled={!isValid || isSubmitting}
          >
            {isSubmitting ? 'Saving…' : 'Save routine'}
          </button>
          <button
            ref={cancelRef}
            className="button button--quiet"
            type="button"
            onClick={cancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        </div>
      </form>
      {showDiscard && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onKeyDown={handleDialogKeyDown}
        >
          <section
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="discard-title"
            aria-describedby="discard-description"
          >
            <h2 id="discard-title">Discard this routine?</h2>
            <p id="discard-description">Your changes haven’t been saved.</p>
            <div className="dialog-actions">
              <button
                ref={keepEditingRef}
                className="button button--secondary"
                type="button"
                onClick={() => setShowDiscard(false)}
              >
                Keep editing
              </button>
              <button
                ref={discardRef}
                className="button button--danger"
                type="button"
                onClick={() => navigate('/today')}
              >
                Discard changes
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
