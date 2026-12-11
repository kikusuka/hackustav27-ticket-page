import React from 'react';
import { GlobalBackground } from './components/GlobalBackground';
import type { TeamInfo } from './types/dashboard';
import { TeamTicketView, type TeamTicketMember } from './views/TeamTicketView';

const team: TeamInfo = {
  id: 'demo-team-01',
  teamCode: 'HU27-DEMO-041',
  name: 'NEXUS FORGE',
  domain: 'Open Innovation',
  projectName: 'Project Aether',
  projectSummary: 'Showcase-only sample team record.',
  repoUrl: '',
  maxMembers: 4,
  tableNumber: 'T-04',
  mentorAssigned: '—',
  members: [
    { id: 'HU27-DEMO-001', name: 'Aarav Sharma', role: 'Full-stack Developer', email: '', avatarUrl: '', isLeader: true, status: 'Confirmed', skills: [], college: 'Demo Institute of Technology', branch: 'Computer Science' },
    { id: 'HU27-DEMO-002', name: 'Diya Raman', role: 'UI / UX Designer', email: '', avatarUrl: '', isLeader: false, status: 'Confirmed', skills: [], college: 'Demo Institute of Technology', branch: 'Information Technology' },
    { id: 'HU27-DEMO-003', name: 'Ishaan Kumar', role: 'Backend Developer', email: '', avatarUrl: '', isLeader: false, status: 'Confirmed', skills: [], college: 'Demo Institute of Technology', branch: 'Computer Science' },
    { id: 'HU27-DEMO-004', name: 'Meera Nair', role: 'ML Engineer', email: '', avatarUrl: '', isLeader: false, status: 'Confirmed', skills: [], college: 'Demo Institute of Technology', branch: 'Artificial Intelligence' },
  ],
};

const passes: TeamTicketMember[] = team.members.map((member, index) => {
  const participantId = member.id;
  const ticketCode = `HU27-PREVIEW-${String(index + 1).padStart(3, '0')}`;
  return {
    member,
    pass: {
      participantId,
      ticketCode,
      passType: 'TEAM PARTICIPANT // GENERAL ACCESS',
      registrationStatus: 'Confirmed',
      gatePassPin: `DEMO-${String(index + 1).padStart(4, '0')}`,
      qrPayload: `HACKUTSAV27|PREVIEW_ONLY|TEAM=HU27-DEMO-041|PARTICIPANT=${participantId}|TICKET=${ticketCode}`,
    },
  };
});

const App: React.FC = () => (
  <div className="app-shell">
    <GlobalBackground />
    <div className="app-content">
      <TeamTicketView team={team} passes={passes} demoMode />
    </div>
  </div>
);

export default App;
