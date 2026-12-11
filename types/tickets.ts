import type { RegistrationStatus, TeamInfo, TeamMember } from './dashboard';

export interface TeamTicketPass {
  participantId: string;
  ticketCode: string;
  qrPayload: string;
  passType: string;
  registrationStatus: RegistrationStatus;
  gatePassPin?: string;
}

export interface TeamTicketMember {
  member: TeamMember;
  pass: TeamTicketPass;
}

export interface TeamTicketData {
  team: TeamInfo;
  passes: TeamTicketMember[];
}
