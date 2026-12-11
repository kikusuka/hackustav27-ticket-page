import React, { useState } from 'react';
import QRCode from 'qrcode';
import type { RegistrationStatus, TeamInfo, TeamMember } from '../types/dashboard';
import { IconTicket, IconUsers } from '../components/HudIcons';
import { MetallicButton } from '../components/MetallicButton';
import { MetallicCard } from '../components/MetallicCard';
import { QRCodeMatrix } from '../components/QRCodeMatrix';
import { StatusIndicator } from '../components/StatusIndicator';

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

export interface TeamTicketViewProps {
  team: TeamInfo;
  passes: TeamTicketMember[];
  demoMode?: boolean;
}

export const TeamTicketView: React.FC<TeamTicketViewProps> = ({ team, passes, demoMode = false }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const copyId = async (participantId: string) => {
    try {
      await navigator.clipboard.writeText(participantId);
      setCopiedId(participantId);
      window.setTimeout(() => setCopiedId((current) => current === participantId ? null : current), 1800);
    } catch {
      setDownloadError('Clipboard access is unavailable in this browser.');
    }
  };

  const downloadQr = async (pass: TeamTicketPass) => {
    try {
      setDownloadError(null);
      const dataUrl = await QRCode.toDataURL(pass.qrPayload, {
        width: 900,
        margin: 3,
        errorCorrectionLevel: 'H',
        color: { dark: '#050506', light: '#F3EFE8' },
      });
      const anchor = document.createElement('a');
      anchor.href = dataUrl;
      anchor.download = `${pass.ticketCode || pass.participantId}-QR.png`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } catch {
      setDownloadError(`Could not generate the QR image for ${pass.participantId}.`);
    }
  };

  const readyCount = passes.filter(({ pass }) => pass.registrationStatus === 'Confirmed').length;

  return (
    <main className="ticket-page">
      {demoMode && (
        <div className="demo-banner" role="status">
          <span className="demo-dot" />
          SHOWCASE PREVIEW // SAMPLE DATA — NOT VALID FOR EVENT ENTRY
        </div>
      )}

      <header className="page-heading">
        <div className="event-brand">
          <span className="event-mark">HU<span>27</span></span>
          <div>
            <p className="eyebrow">NEXT ERA HACKATHON</p>
            <p className="event-name">HACKUTSAV <span>'27</span></p>
          </div>
        </div>
        <div className="heading-meta">
          <span className="eyebrow">PARTICIPANT PORTAL</span>
          <span className="meta-line">DIGITAL GATE PASS / TEAM VIEW</span>
        </div>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow crimson">ACCESS CREDENTIALS // 01</p>
          <h1>TEAM GATE PASS</h1>
          <p className="hero-copy">Every teammate. Every individual pass. One place to access them.</p>
        </div>
        <div className="hero-actions">
          <MetallicButton onClick={() => window.print()} icon={<IconTicket size={15} />}>
            SAVE TEAM PASS / PDF
          </MetallicButton>
        </div>
      </section>

      <MetallicCard
        featured
        title="TEAM CREDENTIAL OVERVIEW"
        subtitle="HACKUTSAV '27 // 19 FEBRUARY 2027"
        icon={<IconUsers size={17} color="#E11D38" />}
        headerRight={<StatusIndicator label={demoMode ? 'PREVIEW DATA' : `${readyCount} / ${passes.length} CONFIRMED`} tone={demoMode ? 'pending' : 'active'} />}
        className="team-overview"
      >
        <div className="team-overview-grid">
          <div>
            <span className="field-label">TEAM NAME</span>
            <h2 className="team-name">{team.name}</h2>
            <p className="team-project">{team.projectName || 'PROJECT NOT PROVIDED'}</p>
          </div>
          <div className="overview-stat">
            <span className="field-label">TEAM CODE</span>
            <strong>{team.teamCode}</strong>
          </div>
          <div className="overview-stat">
            <span className="field-label">TEAM MEMBERS</span>
            <strong>{passes.length.toString().padStart(2, '0')}</strong>
          </div>
          <div className="overview-stat">
            <span className="field-label">VENUE DATE</span>
            <strong>19 FEB 2027</strong>
          </div>
        </div>
      </MetallicCard>

      <div className="passes-heading">
        <div>
          <p className="eyebrow">INDIVIDUAL CREDENTIALS</p>
          <h2>ALL TEAM PASSES <span>({passes.length})</span></h2>
        </div>
        <p className="passes-note">Present the matching QR code for each participant.</p>
      </div>

      <section className="pass-list" aria-label="Individual team member tickets">
        {passes.map(({ member, pass }, index) => (
          <MetallicCard
            key={pass.participantId}
            className="member-pass"
            title={`PARTICIPANT ${String(index + 1).padStart(2, '0')} // ${member.isLeader ? 'TEAM LEAD' : 'TEAM MEMBER'}`}
            subtitle={pass.passType}
            icon={<IconTicket size={16} color="#E11D38" />}
            headerRight={
              <StatusIndicator
                compact
                label={pass.registrationStatus.toUpperCase()}
                tone={pass.registrationStatus === 'Confirmed' ? 'confirmed' : 'pending'}
              />
            }
          >
            <div className="member-pass-grid">
              <div className="member-details">
                <div className="member-identity">
                  <div className="member-index">{String(index + 1).padStart(2, '0')}</div>
                  <div>
                    <h3>{member.name}</h3>
                    <p>{member.role}{member.isLeader ? ' // TEAM LEAD' : ''}</p>
                  </div>
                </div>
                <div className="credential-fields">
                  <div className="credential-field">
                    <span className="field-label">PARTICIPANT ID</span>
                    <strong className="tabular">{pass.participantId}</strong>
                  </div>
                  <div className="credential-field">
                    <span className="field-label">TICKET CODE</span>
                    <strong className="tabular">{pass.ticketCode}</strong>
                  </div>
                  {pass.gatePassPin && (
                    <div className="credential-field">
                      <span className="field-label">GATE PASS PIN</span>
                      <strong className="tabular">{pass.gatePassPin}</strong>
                    </div>
                  )}
                  <div className="credential-field">
                    <span className="field-label">COLLEGE</span>
                    <strong>{member.college || '—'}</strong>
                  </div>
                </div>
                <div className="member-actions no-print">
                  <MetallicButton size="sm" variant="secondary" onClick={() => downloadQr(pass)}>
                    DOWNLOAD QR
                  </MetallicButton>
                  <MetallicButton size="sm" variant="ghost" onClick={() => copyId(pass.participantId)}>
                    {copiedId === pass.participantId ? 'COPIED' : 'COPY ID'}
                  </MetallicButton>
                </div>
              </div>
              <div className="qr-panel">
                <div className="qr-frame">
                  <QRCodeMatrix value={pass.qrPayload} size={154} />
                </div>
                <span className="field-label qr-caption">SCAN FOR ENTRY // {pass.participantId}</span>
              </div>
            </div>
          </MetallicCard>
        ))}
      </section>

      {downloadError && <p className="inline-error" role="alert">{downloadError}</p>}

      <footer className="ticket-footer">
        <div>
          <span className="footer-brand">HACKUTSAV '27</span>
          <span className="footer-separator"> / </span>
          <span>OFFICIAL PARTICIPANT CREDENTIALS</span>
        </div>
        <p>Keep this pass available. Save a copy before arriving at the venue.</p>
      </footer>
    </main>
  );
};
