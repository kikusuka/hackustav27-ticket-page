import type { TeamTicketData } from '../types/tickets';

const API_BASE_URL = import.meta.env.VITE_TICKET_API_BASE_URL ?? '';

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    let message = `Sample API request failed (${response.status}).`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Keep the HTTP status message when the response is not JSON.
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export const ticketApi = {
  getTeamTickets: () => request<TeamTicketData>('/api/team-tickets'),
};
