import { useNavigate } from 'react-router-dom';
import { useRoutines } from '../../application/RoutineProvider';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { toLocalDate } from '../../services/date';
import { RoutineForm } from './RoutineForm';

export default function CreateRoutinePage() {
  useDocumentTitle('Create a routine');
  const navigate = useNavigate();
  const { createRoutine } = useRoutines();
  return (
    <main className="content-page" id="main-content">
      <header className="page-heading page-heading--compact">
        <p className="eyebrow">New routine</p>
        <h1>Create a routine</h1>
        <p>Choose a rhythm that fits your day.</p>
      </header>
      <RoutineForm
        initial={{
          title: '',
          schedule: { kind: 'daily', startLocalDate: toLocalDate(new Date()) },
        }}
        onSave={async (value) => {
          await createRoutine(value);
          navigate('/today', {
            replace: true,
            state: { notice: 'Routine created.' },
          });
        }}
        onCancel={() => navigate('/today')}
      />
    </main>
  );
}
