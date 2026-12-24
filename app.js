const months = ['Januari', 'Februari', 'Mars', 'April', 'Maj', 'Juni', 'Juli', 'Augusti', 'September', 'Oktober', 'November', 'December'];
const weekdays = ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'];
const select = document.querySelector('#month-select');
const title = document.querySelector('#month-title');
const rows = document.querySelector('#prayer-rows');
const previous = document.querySelector('#previous-month');
const next = document.querySelector('#next-month');
const stockholmToday = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Stockholm', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
let currentMonth = stockholmToday.startsWith('2027-') ? Number(stockholmToday.slice(5, 7)) - 1 : 0;

months.forEach((month, index) => select.add(new Option(month, index)));

function renderCalendar() {
  select.value = String(currentMonth);
  title.innerHTML = `${months[currentMonth]} <span>2027</span>`;
  previous.disabled = currentMonth === 0;
  next.disabled = currentMonth === 11;
  rows.replaceChildren();
  PRAYER_TIMES_2027[currentMonth].split(' ').forEach((entry, index) => {
    const date = new Date(Date.UTC(2027, currentMonth, index + 1));
    const isoDate = `2027-${String(currentMonth + 1).padStart(2, '0')}-${String(index + 1).padStart(2, '0')}`;
    const tr = document.createElement('tr');
    if (isoDate === stockholmToday) tr.classList.add('today');
    const dateCell = document.createElement('th');
    dateCell.scope = 'row';
    dateCell.innerHTML = `<span class="date-number">${String(index + 1).padStart(2, '0')}</span><span class="date-weekday">${weekdays[date.getUTCDay()]}</span>`;
    tr.append(dateCell);
    for (let i = 0; i < 24; i += 4) {
      const td = document.createElement('td');
      td.textContent = `${entry.slice(i, i + 2)}:${entry.slice(i + 2, i + 4)}`;
      tr.append(td);
    }
    rows.append(tr);
  });
}
select.addEventListener('change', () => { currentMonth = Number(select.value); renderCalendar(); });
previous.addEventListener('click', () => { if (currentMonth > 0) { currentMonth--; renderCalendar(); } });
next.addEventListener('click', () => { if (currentMonth < 11) { currentMonth++; renderCalendar(); } });
renderCalendar();