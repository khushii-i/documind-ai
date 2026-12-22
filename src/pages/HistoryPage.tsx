import { useNavigate } from 'react-router-dom';
import { HistoryList } from '../components/HistoryList';
import { useAppContext } from '../context/AppContext';

export function HistoryPage() {
  const { history, openHistoryEntry, removeHistoryItem, clearAllHistory } =
    useAppContext();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Summary History
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review, search, reopen, or delete previously generated document summaries saved via the backend history API.
        </p>
      </div>

      <HistoryList
        items={history}
        onOpen={(entry) => {
          openHistoryEntry(entry);
          navigate('/summarize');
        }}
        onDelete={removeHistoryItem}
        onClearAll={clearAllHistory}
        onEmptyAction={() => navigate('/summarize')}
      />
    </div>
  );
}
