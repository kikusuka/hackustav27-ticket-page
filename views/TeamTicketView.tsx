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
export interface TeamTicketMember { member: TeamMember; pass: TeamTicketPass; }
export interface TeamTicketViewProps { team: TeamInfo; passes: TeamTicketMember[]; demoMode?: boolean; }

export const TeamTicketView: React.FC<TeamTicketViewProps> = ({ team, passes, demoMode = false }) => {
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, passes.findIndex(({ member }) => member.isLeader)));
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const active = passes[activeIndex];

  const copyId = async (participantId: string) => {
    try {
      await navigator.clipboard.writeText(participantId);
      setCopiedId(participantId);
      window.setTimeout(() => setCopiedId((current) => current === participantId ? null : current), 1800);
    } catch { setDownloadError('Clipboard access is unavailable in this browser.'); }
  };

  const downloadQr = async (pass: TeamTicketPass) => {
    try {
      setDownloadError(null);
      const dataUrl = await QRCode.toDataURL(pass.qrPayload, {
        width: 900, margin: 3, errorCorrectionLevel: 'H',
        color: { dark: '#050506', light: '#F3EFE8' },
      });
      const anchor = document.createElement('a');
      anchor.href = dataUrl;
      anchor.download = `${pass.ticketCode || pass.participantId}-QR.png`;
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
    } catch { setDownloadError(`Could not generate the QR image for ${pass.participantId}.`); }
  };

  if (!active) return <main className="ticket-page"><p className="inline-error">No team passes are available.</p></main>;

  return (
    <main className="ticket-page">
      {demoMode && <div className="demo-banner" role="status"><span className="demo-dot" />SHOWCASE PREVIEW // SAMPLE DATA — NOT VALID FOR EVENT ENTRY</div>}

      <header className="page-heading">
        <div className="event-brand">
          <span className="event-mark">HU<span>27</span></span>
          <div><p className="eyebrow">NEXT ERA HACKATHON</p><p className="event-name">HACKUTSAV <span>'27</span></p></div>
        </div>
        <div className="heading-meta"><span className="eyebrow">PARTICIPANT PORTAL</span><span className="meta-line">DIGITAL GATE PASS / TEAM VIEW</span></div>
      </header>

      <section className="hero">
        <div><p className="eyebrow crimson">TEAM CREDENTIALS // {String(activeIndex + 1).padStart(2, '0')}</p><h1>YOUR GATE PASS</h1><p className="hero-copy">Your ticket, with every teammate's pass close at hand.</p></div>
        <div className="hero-actions"><MetallicButton onClick={() => window.print()} icon={<IconTicket size={15} />}>SAVE TEAM PASSES / PDF</MetallicButton></div>
      </section>

      <section className="team-strip" aria-label="Team information">
        <div><span className="field-label">TEAM</span><strong>{team.name}</strong></div>
        <div><span className="field-label">TEAM CODE</span><strong>{team.teamCode}</strong></div>
        <div><span className="field-label">PROJECT</span><strong>{team.projectName || '—'}</strong></div>
        <div><span className="field-label">TEAM PASSES</span><strong>{String(passes.length).padStart(2, '0')}</strong></div>
      </section>

      <div className="deck-instruction"><span className="eyebrow">SELECT A TICKET</span><span className="deck-hint">HOVER TO LIFT · CLICK TO BRING FORWARD</span></div>
      <section className="ticket-deck" aria-label="Interactive team ticket deck">
        <div className="active-ticket-wrap" key={active.pass.participantId}>
          <MetallicCard
            featured
            className="active-ticket"
            title="OFFICIAL HACKUTSAV '27 GATE PASS"
            subtitle={active.pass.passType}
            icon={<IconTicket size={17} color="#E11D38" />}
            headerRight={<StatusIndicator label={`REGISTRATION: ${active.pass.registrationStatus}`} tone={active.pass.registrationStatus === 'Confirmed' ? 'confirmed' : 'pending'} />}
          >
            <div className="official-ticket-grid">
              <div className="official-qr-column">
                <div className="official-qr-frame"><QRCodeMatrix value={active.pass.qrPayload} size={210} /></div>
                <div className="member-actions no-print">
                  <MetallicButton size="sm" onClick={() => downloadQr(active.pass)}>DOWNLOAD QR PASS</MetallicButton>
                  <MetallicButton size="sm" variant="secondary" onClick={() => copyId(active.pass.participantId)}>{copiedId === active.pass.participantId ? 'ID COPIED' : 'COPY PARTICIPANT ID'}</MetallicButton>
                </div>
              </div>
              <div className="official-ticket-details">
                <div className="official-ticket-fields">
                  <div className="credential-field"><span className="field-label">PARTICIPANT ID</span><strong className="tabular">{active.pass.participantId}</strong></div>
                  <div className="credential-field"><span className="field-label">GATE PASS PIN</span><strong className="tabular">{active.pass.gatePassPin || '—'}</strong></div>
                  <div className="credential-field"><span className="field-label">HOLDER</span><strong>{active.member.name}</strong></div>
                  <div className="credential-field"><span className="field-label">ASSIGNED TEAM</span><strong>{team.name}</strong></div>
                </div>
                <div className="official-event-field"><span className="field-label">ALLOCATED BAY & EVENT DATE</span><strong>{team.tableNumber || 'BAY PENDING'} // 19 FEBRUARY 2027 (08:00 AM CHECK-IN)</strong></div>
                <div className="official-role-line"><span>{active.member.role}</span><span>{active.member.college || 'COLLEGE NOT PROVIDED'}</span></div>
              </div>
            </div>
          </MetallicCard>
        </div>

        <div className="deck-previews" aria-label="Other team tickets">
          {passes.map(({ member, pass }, index) => ({ member, pass, index }))
            .filter(({ index }) => index !== activeIndex)
            .sort((a, b) => {
              if (a.member.isLeader !== b.member.isLeader) return a.member.isLeader ? -1 : 1;
              return a.index - b.index;
            })
            .map(({ member, pass, index }, stackIndex) => (
              <button
                type="button"
                key={pass.participantId}
                className="deck-preview"
                style={{ '--stack-index': stackIndex } as React.CSSProperties}
                onClick={() => setActiveIndex(index)}
                aria-label={`Show ${member.name}'s ticket`}
              >
                <span className="preview-mark"><IconUsers size={17} /></span>
                <span className="preview-name">{member.name}</span>
                <span className="preview-role">{member.isLeader ? 'TEAM LEAD' : member.role}</span>
                <span className="preview-id">{pass.participantId}</span>
                <span className="preview-open">OPEN PASS ↗</span>
              </button>
            ))}
        </div>
      </section>

      <div className="deck-footer"><span className="eyebrow">{activeIndex + 1} / {passes.length} PASS SELECTED</span><span className="deck-hint">THE FRONT TICKET IS THE ACTIVE PASS</span></div>
      {downloadError && <p className="inline-error" role="alert">{downloadError}</p>}
      <footer className="ticket-footer"><div><span className="footer-brand">HACKUTSAV '27</span><span className="footer-separator"> / </span><span>OFFICIAL PARTICIPANT CREDENTIALS</span></div><p>Keep this pass available. Save a copy before arriving at the venue.</p></footer>
    </main>
  );
};
