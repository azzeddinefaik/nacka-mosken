const hijriFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-civil', {
  timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric'
});

function hijriDate(date) {
  const parts = hijriFormatter.formatToParts(date);
  const day = parts.find(part => part.type === 'day').value;
  const month = parts.find(part => part.type === 'month').value.replaceAll('ʻ', "'");
  return `${day} ${month}`;
}

function downloadCalendar(month) {
  if (!window.jspdf) throw new Error('PDF-biblioteket kunde inte laddas.');
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
  const width = doc.internal.pageSize.getWidth();
  const ink = '#172933';
  const muted = '#5b6b70';
  const line = '#dce6e2';
  const x = [47, 117, 184, 255, 311, 366, 420, 477, 533];
  const headers = ['DAG', 'DATUM', 'HIJRI', 'FAJR', 'SOLUPPG.', 'DHUHR', 'ASR', 'MAGHRIB', 'ISHA'];
  const entries = PRAYER_TIMES_2027[month].split(' ');
  doc.setProperties({ title: `Bönetider ${months[month]} 2027 – Stockholm`, author: 'Nacka Somaliska Förening' });

  doc.setTextColor(ink);
  doc.setFont('helvetica', 'bold').setFontSize(23).text('BÖNETIDER', 43, 56);
  doc.setFont('helvetica', 'normal').setFontSize(12).text(`${months[month].toUpperCase()} 2027  ·  STOCKHOLM`, width - 43, 54, { align: 'right' });
  doc.setDrawColor('#25675e').setLineWidth(2).line(43, 68, width - 43, 68);
  doc.setFont('helvetica', 'bold').setFontSize(8).setTextColor(muted);
  headers.forEach((header, i) => doc.text(header, x[i], 84, i ? { align: 'center' } : {}));
  doc.setDrawColor(line).setLineWidth(0.7).line(43, 91, width - 43, 91);

  entries.forEach((entry, index) => {
    const date = new Date(Date.UTC(2027, month, index + 1, 12));
    const friday = date.getUTCDay() === 5;
    const y = 105 + index * 16.05;
    if (friday) doc.setFillColor('#edf4f1').roundedRect(41, y - 11, width - 82, 15, 2, 2, 'F');
    doc.setTextColor(ink).setFont('helvetica', friday ? 'bold' : 'normal').setFontSize(8.8);
    const dayName = weekdays[date.getUTCDay()];
    doc.text(dayName[0].toUpperCase() + dayName.slice(1), x[0], y);
    const times = entry.match(/.{4}/g).map(time => `${time.slice(0, 2)}:${time.slice(2)}`);
    const cells = [`${index + 1}/${month + 1}`, hijriDate(date), ...times];
    cells.forEach((value, i) => doc.text(value, x[i + 1], y, { align: 'center' }));
  });

  doc.setDrawColor(line).line(43, 631.89, width - 43, 631.89);
  doc.setTextColor(muted).setFont('helvetica', 'normal').setFontSize(7.5);
  doc.text('Källa: Islamiska Förbundet i Sverige, Stockholm · Svensk lokal tid.', 43, 643.89);
  doc.text('Stockholmstider; kontrollera lokal anpassning för Nacka/Saltsjöbaden.', 43, 654.89);
  doc.text('Hijri enligt civil kalender; datum kan variera med månobservation.', 43, 665.89);

  doc.setFillColor(ink).setDrawColor(ink);
  doc.rect(74, 714.89, 46, 22, 'F');
  doc.rect(70, 699.89, 5, 37, 'F');
  doc.rect(119, 699.89, 5, 37, 'F');
  doc.path([
    { op: 'm', c: [76, 714.89] },
    { op: 'c', c: [77, 702.89, 86, 696.89, 97, 691.89] },
    { op: 'c', c: [108, 696.89, 117, 702.89, 118, 714.89] },
    { op: 'h', c: [] }
  ]).fill();
  doc.line(97, 691.89, 97, 685.89).circle(97, 683.89, 2, 'S');
  doc.setFillColor('#ffffff').roundedRect(93, 722.89, 8, 14, 4, 4, 'F');
  doc.setTextColor(ink).setFont('helvetica', 'bold').setFontSize(17).text('NACKA SOMALISKA FÖRENING', 138, 702.89);
  doc.setFontSize(9).text('Harrgatan 15 bv, 133 42, Saltsjöbaden', 138, 717.89);
  doc.setFont('helvetica', 'normal').setFontSize(10);
  doc.text('Swish: 123 596 30 53    Plusgiro: 12 66 74-1', width / 2, 753.89, { align: 'center' });
  doc.text('Telefon: 073 445 34 41', width / 2, 771.89, { align: 'center' });
  doc.save(`bonetider-${months[month].toLowerCase()}-2027-stockholm.pdf`);
}

document.querySelector('#download-pdf').addEventListener('click', () => {
  const status = document.querySelector('#pdf-status');
  try {
    downloadCalendar(currentMonth);
    status.textContent = '';
  } catch (error) {
    status.textContent = 'PDF-filen kunde inte skapas. Kontrollera installationen och försök igen.';
    console.error(error);
  }
});