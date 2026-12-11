import React, { useRef, useState } from 'react';
import QRCode from 'qrcode';
import type { TeamInfo } from '../types/dashboard';
import type { TeamTicketMember } from '../types/tickets';
import { IconTicket, IconUsers } from '../components/HudIcons';
import { MetallicButton } from '../components/MetallicButton';
import { MetallicCard } from '../components/MetallicCard';
import { QRCodeMatrix } from '../components/QRCodeMatrix';
import { StatusIndicator } from '../components/StatusIndicator';

export interface TeamTicketViewProps { team: TeamInfo; passes: TeamTicketMember[]; demoMode?: boolean; }

export const TeamTicketView: React.FC<TeamTicketViewProps> = ({ team, passes, demoMode = false }) => {
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, passes.findIndex(({ member }) => member.isLeader)));
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const activeTicketRef = useRef<HTMLDivElement | null>(null);
  const isAnimatingRef = useRef(false);
  const active = passes[activeIndex];

  const bringTicketForward = async (event: React.MouseEvent<HTMLButtonElement>, index: number) => {
    if (isAnimatingRef.current || index === activeIndex) return;

    const source = event.currentTarget;
    const target = activeTicketRef.current;
    if (!target) {
      setActiveIndex(index);
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActiveIndex(index);
      return;
    }

    const sourceRect = source.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const movingTicket = source.cloneNode(true) as HTMLButtonElement;
    const computedStyle = window.getComputedStyle(source);

    isAnimatingRef.current = true;
    movingTicket.setAttribute('aria-hidden', 'true');
    movingTicket.removeAttribute('aria-label');
    movingTicket.tabIndex = -1;
    movingTicket.style.position = 'fixed';
    movingTicket.style.left = `${sourceRect.left}px`;
    movingTicket.style.top = `${sourceRect.top}px`;
    movingTicket.style.width = `${sourceRect.width}px`;
    movingTicket.style.height = `${sourceRect.height}px`;
    movingTicket.style.margin = '0';
    movingTicket.style.zIndex = '1000';
    movingTicket.style.pointerEvents = 'none';
    movingTicket.style.transformOrigin = computedStyle.transformOrigin;
    movingTicket.style.transform = computedStyle.transform;
    movingTicket.style.transition = 'none';
    movingTicket.style.animation = 'none';
    movingTicket.style.willChange = 'left, top, width, height, transform, opacity';
    document.body.appendChild(movingTicket);

    try {
      const animation = movingTicket.animate(
        [
          {
            left: `${sourceRect.left}px`,
            top: `${sourceRect.top}px`,
            width: `${sourceRect.width}px`,
            height: `${sourceRect.height}px`,
            transform: computedStyle.transform,
            filter: 'brightness(1.12)',
            opacity: 1,
          },
          {
            left: `${targetRect.left - 4}px`,
            top: `${targetRect.top - 13}px`,
            width: `${targetRect.width + 8}px`,
            height: `${targetRect.height + 8}px`,
            transform: 'rotate(0deg) scale(1.015)',
            filter: 'brightness(1.28)',
            opacity: 1,
            offset: 0.82,
          },
          {
            left: `${targetRect.left}px`,
            top: `${targetRect.top}px`,
            width: `${targetRect.width}px`,
            height: `${targetRect.height}px`,
            transform: 'rotate(0deg) scale(1)',
            filter: 'brightness(1)',
            opacity: 1,
          },
        ],
        { duration: 560, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'forwards' },
      );

      await animation.finished;

      // Mount the real active pass underneath the moving ticket, then remove the
      // visual clone on the next paint so there is no blank frame or second entrance pulse.
      setActiveIndex(index);
      await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
    } catch {
      // If the browser cannot finish the visual transition, still complete selection.
      setActiveIndex(index);
    } finally {
      movingTicket.remove();
      isAnimatingRef.current = false;
    }
  };

  const downloadQr = async ({ member, pass }: TeamTicketMember) => {
    try {
      setDownloadError(null);
      const qrDataUrl = await QRCode.toDataURL(pass.qrPayload, {
        width: 520,
        margin: 4,
        errorCorrectionLevel: 'H',
        color: { dark: '#050506', light: '#FFFFFF' },
      });

      const qrImage = new Image();
      qrImage.src = qrDataUrl;
      await qrImage.decode();

      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 1400;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas is unavailable.');

      context.fillStyle = '#F3EFE8';
      context.fillRect(0, 0, canvas.width, canvas.height);

      context.strokeStyle = '#241317';
      context.lineWidth = 4;
      context.strokeRect(34, 34, 892, 1332);
      context.strokeStyle = '#B5122A';
      context.lineWidth = 2;
      context.strokeRect(52, 52, 856, 1328);

      context.textAlign = 'center';
      context.fillStyle = '#241317';
      context.font = '700 32px Arial, sans-serif';
      context.fillText("HACKUTSAV '27", 480, 118);
      context.fillStyle = '#65585A';
      context.font = '16px Arial, sans-serif';
      context.fillText('OFFICIAL PARTICIPANT GATE PASS', 480, 151);

      context.fillStyle = '#171114';
      context.font = '700 38px Arial, sans-serif';
      context.fillText(member.name, 480, 218, 790);
      context.fillStyle = '#65585A';
      context.font = '18px Arial, sans-serif';
      context.fillText([member.role, member.college].filter(Boolean).join('  ·  '), 480, 252, 790);

      context.fillStyle = '#FFFFFF';
      context.fillRect(176, 286, 608, 608);
      context.strokeStyle = '#241317';
      context.lineWidth = 2;
      context.strokeRect(176, 286, 608, 608);
      context.drawImage(qrImage, 220, 330, 520, 520);

      const drawField = (label: string, value: string, x: number, y: number, width: number) => {
        context.textAlign = 'left';
        context.fillStyle = '#76696B';
        context.font = '700 14px Arial, sans-serif';
        context.fillText(label.toUpperCase(), x, y);
        context.fillStyle = '#241317';
        context.font = '700 21px Arial, sans-serif';
        context.fillText(value || '—', x, y + 32, width);
        context.strokeStyle = 'rgba(36, 19, 23, 0.18)';
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(x, y + 48);
        context.lineTo(x + width, y + 48);
        context.stroke();
      };

      drawField('Holder', member.name, 96, 956, 350);
      drawField('Team', team.name, 514, 956, 350);
      drawField('Pass type', pass.passType, 96, 1058, 350);
      drawField('Ticket code', pass.ticketCode, 514, 1058, 350);
      drawField('Gate pass PIN', pass.gatePassPin || '—', 96, 1160, 350);
      drawField('Registration', pass.registrationStatus, 514, 1160, 350);
      drawField(
        'Allocated bay / event',
        `${team.tableNumber || 'BAY PENDING'} · 19 FEBRUARY 2027 · 08:00 AM CHECK-IN`,
        96,
        1262,
        768,
      );

      context.textAlign = 'center';
      context.fillStyle = '#8A1A2B';
      context.font = '700 15px Arial, sans-serif';
      context.fillText('DO NOT SHARE YOUR QR WITH OTHERS.', 480, 1340);

      const imageBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Could not create the ticket image.'));
        }, 'image/png');
      });
      const imageUrl = URL.createObjectURL(imageBlob);
      const anchor = document.createElement('a');
      const safeName = member.name.trim().replace(/[^a-z0-9-_]+/gi, '-').replace(/^-|-$/g, '');
      anchor.href = imageUrl;
      anchor.download = `${safeName || 'participant'}-Hackutsav27-Gate-Pass.png`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(imageUrl), 1000);
    } catch {
      setDownloadError('Could not prepare the ticket image. Please try again.');
    }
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
        <div className="active-ticket-wrap" key={active.pass.participantId} ref={activeTicketRef}>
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
                <p className="qr-security-notice" role="note">DO NOT SHARE YOUR QR WITH OTHERS.</p>
                <div className="member-actions no-print">
                  <MetallicButton size="sm" onClick={() => void downloadQr(active)}>DOWNLOAD QR PASS</MetallicButton>
                </div>
              </div>
              <div className="official-ticket-details">
                <div className="official-ticket-fields">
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
                onClick={(event) => void bringTicketForward(event, index)}
                aria-label={`Show ${member.name}'s ticket`}
              >
                <span className="preview-mark"><IconUsers size={17} /></span>
                <span className="preview-name">{member.name}</span>
                <span className="preview-role">{member.isLeader ? 'TEAM LEAD' : member.role}</span>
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
