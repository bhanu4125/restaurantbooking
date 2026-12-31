import { CalendarPlus, Download, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { downloadReservationIcs } from '../../utils/calendarExport.js';

/**
 * Editorial QR Check-In Pass card with downloadable SVG/PNG pass, print view,
 * and .ics calendar invite export.
 */
export default function QrCheckInPass({
  confirmationCode = 'AMB-0000',
  date,
  timeSlot,
  timeSlotLabel,
  partySize = 2,
  guestName = 'Guest',
  tableLabel = '',
}) {
  const qrPayload = JSON.stringify({
    restaurant: 'AMBRA',
    code: confirmationCode,
    date: String(date || '').slice(0, 10),
    timeSlot,
    partySize,
  });

  const handleDownloadPass = () => {
    const svgEl = document.getElementById(`ambra-qr-${confirmationCode}`);
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgEl);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AMBRA-Pass-${confirmationCode}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ambra-card overflow-hidden p-6 sm:p-8">
      <div className="flex flex-col items-center text-center">
        <p className="ambra-eyebrow">Digital Check-In Pass</p>
        <p className="mt-2 font-display text-4xl tracking-[0.08em] text-burgundy">
          {confirmationCode}
        </p>

        <div className="mt-5 rounded-2xl border border-hairline bg-white p-5 shadow-card">
          <QRCodeSVG
            id={`ambra-qr-${confirmationCode}`}
            value={qrPayload}
            size={168}
            bgColor="#FFFFFF"
            fgColor="#181615"
            level="M"
          />
        </div>

        <p className="mt-4 text-xs text-ink-muted">
          Present this pass to the maître d&rsquo; upon arrival at{' '}
          <span className="font-semibold text-ink">12 Via del Sole</span>.
        </p>

        <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() =>
              downloadReservationIcs({
                confirmationCode,
                date,
                timeSlot,
                partySize,
                tableLabel,
                guestName,
              })
            }
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-burgundy px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-cream transition hover:bg-burgundy-dark"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Add to Calendar (.ics)
          </button>

          <button
            type="button"
            onClick={handleDownloadPass}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-hairline bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink transition hover:border-burgundy hover:text-burgundy"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Save QR
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-hairline bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ink transition hover:border-burgundy hover:text-burgundy"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print
          </button>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-hairline pt-5 text-xs sm:grid-cols-4">
        <div>
          <dt className="font-bold uppercase tracking-[0.16em] text-ink-soft">Guest</dt>
          <dd className="mt-1 font-semibold text-ink">{guestName}</dd>
        </div>
        <div>
          <dt className="font-bold uppercase tracking-[0.16em] text-ink-soft">Date</dt>
          <dd className="mt-1 font-semibold text-ink">{String(date || '').slice(0, 10)}</dd>
        </div>
        <div>
          <dt className="font-bold uppercase tracking-[0.16em] text-ink-soft">Seating</dt>
          <dd className="mt-1 font-semibold text-ink">{timeSlotLabel || timeSlot}</dd>
        </div>
        <div>
          <dt className="font-bold uppercase tracking-[0.16em] text-ink-soft">Party</dt>
          <dd className="mt-1 font-semibold text-ink">
            {partySize} {partySize === 1 ? 'Guest' : 'Guests'}
          </dd>
        </div>
      </dl>
    </div>
  );
}
