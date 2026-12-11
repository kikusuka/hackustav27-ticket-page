import type { TeamTicketData } from '../types/tickets';

const API_BASE_URL = import.meta.env.VITE_TICKET_API_BASE_URL ?? '';

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const requireString = (value: unknown, field: string): string => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`Ticket API returned an invalid or missing "${field}" field.`);
  }
  return value;
};

function validateTeamTicketData(value: unknown): TeamTicketData {
  if (!isRecord(value) || !isRecord(value.team) || !Array.isArray(value.passes)) {
    throw new Error('Ticket API returned an invalid response. Please refresh and try again.');
  }

  const team = value.team;
  requireString(team.id, 'team.id');
  requireString(team.teamCode, 'team.teamCode');
  requireString(team.name, 'team.name');
  if (!Array.isArray(team.members)) {
    throw new Error('Ticket API returned an invalid team roster.');
  }

  for (const [index, member] of team.members.entries()) {
    if (!isRecord(member)) throw new Error(`Ticket API returned an invalid team member at position ${index + 1}.`);
    requireString(member.id, `team.members[${index}].id`);
    requireString(member.name, `team.members[${index}].name`);
    requireString(member.role, `team.members[${index}].role`);
    if (typeof member.isLeader !== 'boolean') {
      throw new Error(`Ticket API returned an invalid leader flag for team member ${index + 1}.`);
    }
  }

  const seenParticipants = new Set<string>();
  for (const [index, item] of value.passes.entries()) {
    if (!isRecord(item) || !isRecord(item.member) || !isRecord(item.pass)) {
      throw new Error(`Ticket API returned an invalid ticket at position ${index + 1}.`);
    }

    const memberId = requireString(item.member.id, `passes[${index}].member.id`);
    const participantId = requireString(item.pass.participantId, `passes[${index}].pass.participantId`);
    requireString(item.member.name, `passes[${index}].member.name`);
    requireString(item.member.role, `passes[${index}].member.role`);
    requireString(item.pass.ticketCode, `passes[${index}].pass.ticketCode`);
    requireString(item.pass.qrPayload, `passes[${index}].pass.qrPayload`);
    requireString(item.pass.passType, `passes[${index}].pass.passType`);

    if (memberId !== participantId) {
      throw new Error(`Ticket API returned a ticket linked to the wrong participant at position ${index + 1}.`);
    }
    if (seenParticipants.has(participantId)) {
      throw new Error('Ticket API returned duplicate passes for the same participant.');
    }
    seenParticipants.add(participantId);

    if (item.pass.registrationStatus !== 'Confirmed' && item.pass.registrationStatus !== 'Pending') {
      throw new Error(`Ticket API returned an unsupported registration status for ticket ${index + 1}.`);
    }
  }

  if (value.paymentStatus !== undefined && !['Verified', 'Pending', 'Failed', 'Rejected', 'Refunded'].includes(String(value.paymentStatus))) {
    throw new Error('Ticket API returned an unsupported team payment status.');
  }

  if (value.currentParticipantId !== undefined) {
    const currentParticipantId = requireString(value.currentParticipantId, 'currentParticipantId');
    if (!seenParticipants.has(currentParticipantId)) {
      throw new Error('Your participant identity was not matched to an issued team pass.');
    }
  }

  return value as unknown as TeamTicketData;
}

async function request<T>(path: string, validate: (value: unknown) => T): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
    credentials: 'include',
    cache: 'no-store',
  });

  if (!response.ok) {
    let message = `Ticket API request failed (${response.status}).`;
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Keep the HTTP status message when the response is not JSON.
    }
    throw new Error(message);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error('Ticket API returned invalid JSON. Please try again.');
  }
  return validate(body);
}

export const ticketApi = {
  getTeamTickets: () => request('/api/team-tickets', validateTeamTicketData),
};
