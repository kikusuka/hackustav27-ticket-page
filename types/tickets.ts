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
  /** Authenticated participant ID, used to place their own pass first. */
  currentParticipantId?: string;
  team: TeamInfo;
  passes: TeamTicketMember[];
}
