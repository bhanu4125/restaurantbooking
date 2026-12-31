/**
 * Generates and downloads an RFC 5545 .ics calendar invite for an AMBRA reservation.
 */
export function downloadReservationIcs({
  confirmationCode,
  date,
  timeSlot = '19:30',
  partySize = 2,
  tableLabel = '',
  guestName = '',
}) {
  const datePart = String(date || new Date().toISOString()).slice(0, 10).replace(/-/g, '');
  const [hourStr = '19', minStr = '30'] = String(timeSlot).split(':');
  const startHour = Number(hourStr);
  const startMin = Number(minStr);
  const endHour = (startHour + 2) % 24;

  const pad = (n) => String(n).padStart(2, '0');
  const dtStart = `${datePart}T${pad(startHour)}${pad(startMin)}00`;
  const dtEnd = `${datePart}T${pad(endHour)}${pad(startMin)}00`;

  const descriptionLines = [
    `Confirmation Code: ${confirmationCode || 'AMB-XXXX'}`,
    `Party Size: ${partySize} ${partySize === 1 ? 'Guest' : 'Guests'}`,
    tableLabel ? `Table: ${tableLabel}` : '',
    guestName ? `Guest: ${guestName}` : '',
    'AMBRA Ristorante · 12 Via del Sole, Florence',
  ]
    .filter(Boolean)
    .join('\\n');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AMBRA Ristorante//Reservation Pass//EN',
    'BEGIN:VEVENT',
    `UID:${confirmationCode || Date.now()}@ambra.restaurant`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:Dinner at AMBRA (${confirmationCode || 'Confirmed'})`,
    `DESCRIPTION:${descriptionLines}`,
    'LOCATION:12 Via del Sole, 50123 Firenze FI, Italy',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `AMBRA-${confirmationCode || 'Reservation'}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
