import React, { useEffect, useState } from 'react';
import { GlobalBackground } from './components/GlobalBackground';
import { ticketApi } from './services/ticketApi';
import type { TeamTicketData } from './types/tickets';
import { TeamTicketView } from './views/TeamTicketView';

const App: React.FC = () => {
  const [data, setData] = useState<TeamTicketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTickets = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await ticketApi.getTeamTickets();
      setData(response);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load team passes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadTickets();
  }, []);

  return (
    <div className="app-shell">
      <GlobalBackground />
      <div className="app-content">
        {loading && <main className="ticket-page api-state" role="status">LOADING TEAM PASSES...</main>}
        {!loading && error && (
          <main className="ticket-page api-state">
            <p className="inline-error" role="alert">{error}</p>
            <button className="api-retry" type="button" onClick={() => void loadTickets()}>RETRY CONNECTION</button>
          </main>
        )}
        {!loading && !error && data && (
          <TeamTicketView team={data.team} passes={data.passes} currentParticipantId={data.currentParticipantId} paymentStatus={data.paymentStatus} onRetryPaymentStatus={() => void loadTickets()} />
        )}
      </div>
    </div>
  );
};

export default App;
