import QRCode from 'qrcode';
import type { TeamTicketMember } from '../types/tickets';
import type { TeamInfo } from '../types/dashboard';

export async function createTicketImage(
  ticket: TeamTicketMember,
  team: TeamInfo,
): Promise<string> {
  const { member, pass } = ticket;
  if (!pass.qrPayload?.trim()) throw new Error('Ticket has no QR payload.');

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
  context.strokeRect(52, 52, 856, 1296);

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
  drawField('Allocated bay / event', `${team.tableNumber || 'BAY PENDING'} · 19 FEBRUARY 2027 · 08:00 AM CHECK-IN`, 96, 1262, 768);

  context.textAlign = 'center';
  context.fillStyle = '#8A1A2B';
  context.font = '700 15px Arial, sans-serif';
  context.fillText('DO NOT SHARE YOUR QR WITH OTHERS.', 480, 1340);
  return canvas.toDataURL('image/png');
}

export async function downloadTeamPassesPdf(
  passes: TeamTicketMember[],
  team: TeamInfo,
): Promise<void> {
  if (!passes.length) throw new Error('There are no issued team passes to download.');
  const images = await Promise.all(passes.map((ticket) => createTicketImage(ticket, team)));
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });

  images.forEach((image, index) => {
    if (index > 0) pdf.addPage('a4', 'portrait');
    pdf.addImage(image, 'PNG', 10, 10, 190, 277, undefined, 'FAST');
  });

  pdf.save('Hackutsav27-Team-Passes.pdf');
}
