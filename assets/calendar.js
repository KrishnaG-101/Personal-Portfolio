// Keep the renderer and its fallback in a single response so cached
// tool or portrait data cannot change the calendar schema.
(() => {
  const $ = selector => document.querySelector(selector);
  // Public GitHub calendar through 2026-12-18. Levels come directly from GitHub.
  const snapshot = {"start":"2025-12-14","counts":[0,0,0,0,0,1,2,1,2,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,0,3,0,0,0,0,0,0,0,0,0,0,0,0,0,6,6,0,0,0,0,1,1,0,0,0,0,0,0,0,0,1,0,0,3,3,2,0,0,0,2,2,0,0,0,0,0,8,0,0,2,0,0,0,0,1,0,4,4,1,0,4,0,0,0,0,45,0,0,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,3,0,0,0,0,0,0,2,0,0,0,0,0,0,0,4,0,0,0,0,0,0,6,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,7,0,0,0,3,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1,1,0,3,3,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,2,0,7,2,4,8,2,7,1,0,0,0,0,1,0,0,1,1,6,2,1,0,3,0,15,1,1,2,4,0,7,0,0,0,6,4,3,0,0,7,0,2,6,2,0,0,0,0,5,1,14,0,0,3,1,4,2,0,3,0,0,0,0,0,0,0,0,0,4,2,0,0,0,0,0,4,4,0,0,12,0,3,3,0,0,10,0,7,2,0,0,5,0,0,1,0,0,3,1,0,0,0,0,0,0,0,0],"levels":[0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0,0,1,1,0,0,0,0,0,0,0,0,1,0,0,1,1,1,0,0,0,1,1,0,0,0,0,0,3,0,0,1,0,0,0,0,1,0,2,2,1,0,2,0,0,0,0,4,0,0,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,2,0,0,0,0,0,0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,1,0,3,1,2,3,1,3,1,0,0,0,0,1,0,0,1,1,2,1,1,0,1,0,4,1,1,1,2,0,3,0,0,0,2,2,1,0,0,3,0,1,2,1,0,0,0,0,2,1,4,0,0,1,1,2,1,0,1,0,0,0,0,0,0,0,0,0,2,1,0,0,0,0,0,2,2,0,0,4,0,1,1,0,0,4,0,3,1,0,0,2,0,0,1,0,0,1,1,0,0,0,0,0,0,0,0]};

  // GitHub weeks begin on Sunday. UTC keeps each day in its original column.
  const dayMs = 86400000;
  const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });
  const monthFormat = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });
  const cells = $('#cells');
  const dateOutput = $('#date');
  const graphScroll = $('.graph-scroll');
  const calendarHint = 'Select a day for details';
  let displayed;
  function calendar({ start, counts, levels }) {
    displayed = { start, counts, levels };
    const first = Date.parse(start);
    const offset = new Date(first).getUTCDay();
    const weeks = Math.ceil((counts.length + offset) / 7);
    const columns = 'repeat(' + weeks + ', minmax(0, 1fr))';
    const fragment = document.createDocumentFragment();
    const months = $('.months');
    months.replaceChildren();
    cells.style.gridTemplateColumns = months.style.gridTemplateColumns = columns;
    let longest = 0;
    let run = 0;
    let total = 0;
    let active = 0;
    counts.forEach((count, index) => {
      total += count;
      if (count) active++;
      run = count ? run + 1 : 0;
      longest = Math.max(longest, run);
      const date = new Date(first + index * dayMs);
      const week = Math.floor((index + offset) / 7);
      if (date.getUTCDate() === 1 && week < weeks - 2) {
        const month = document.createElement('span');
        month.textContent = monthFormat.format(date);
        month.style.gridColumn = String(week + 1);
        months.append(month);
      }
      const cell = document.createElement('button');
      cell.style.gridArea = (date.getUTCDay() + 1) + ' / ' + (week + 1);
      cell.dataset.date = date.toISOString().slice(0, 10);
      cell.dataset.level = levels[index];
      cell.tabIndex = index === counts.length - 1 ? 0 : -1;
      cell.style.setProperty('--power', levels[index] * 25 + '%');
      cell.style.setProperty('--delay', ((weeks - 1 - week) * 16 + date.getUTCDay() * 35) + 'ms');
      const detail = dateFormat.format(date) + ' · ' + count + (count === 1 ? ' contribution' : ' contributions');
      cell.setAttribute('aria-label', detail);
      cell.addEventListener('pointerenter', () => { dateOutput.value = detail; });
      cell.addEventListener('focus', () => {
        cells.querySelector('[tabindex="0"]').tabIndex = -1;
        cell.tabIndex = 0;
        dateOutput.value = detail;
      });
      cell.addEventListener('click', () => {
        cell.focus({ preventScroll: true });
        dateOutput.value = detail;
      });
      fragment.append(cell);
    });
    $('#total').textContent = total;
    $('#active').textContent = active;
    $('#streak').textContent = longest + (longest === 1 ? ' day' : ' days');
    $('#calendar-range').textContent = dateFormat.format(first) + ' – ' + dateFormat.format(first + (counts.length - 1) * dayMs);
    dateOutput.value = calendarHint;
    cells.replaceChildren(fragment);
    graphScroll.scrollLeft = graphScroll.scrollWidth;
  }

  // A hidden Workbench tab has no scroll extent until it opens.
  let graphWidth = 0;
  new ResizeObserver(() => {
    const width = graphScroll.clientWidth;
    if (width && width !== graphWidth && !cells.matches(':focus-within')) {
      graphScroll.scrollLeft = graphScroll.scrollWidth;
    }
    graphWidth = width;
  }).observe(graphScroll);
  cells.addEventListener('pointerleave', () => {
    dateOutput.value = cells.querySelector(':focus')?.getAttribute('aria-label') || calendarHint;
  });
  cells.addEventListener('focusout', () => { dateOutput.value = calendarHint; });
  cells.addEventListener('keydown', event => {
    const step = { ArrowUp: -1, ArrowDown: 1, ArrowRight: 7, ArrowLeft: -7 }[event.key];
    if (!step && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const index = Array.prototype.indexOf.call(cells.children, event.target);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? cells.childElementCount - 1 : index + step;
    cells.children[next]?.focus();
  });
  calendar(snapshot);
  function sizeCalendar(enlarged) {
    const extent = graphScroll.scrollWidth - graphScroll.clientWidth;
    const ratio = extent ? graphScroll.scrollLeft / extent : 1;
    $('.graph').classList.toggle('enlarged', enlarged);
    $('#zoom').setAttribute('aria-pressed', String(enlarged));
    $('#zoom').textContent = enlarged ? 'Shrink grid' : 'Enlarge grid';
    graphScroll.scrollLeft = ratio * (graphScroll.scrollWidth - graphScroll.clientWidth);
  }
  if (matchMedia('(pointer: coarse), (max-width: 735px)').matches) sizeCalendar(true);
  $('#zoom').addEventListener('click', () => {
    sizeCalendar(!$('.graph').classList.contains('enlarged'));
  });
  const gridObserver = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      cells.classList.add('visible');
      gridObserver.disconnect();
    }
  }, { rootMargin: '0px 0px -' + Math.round(innerHeight * .3) + 'px 0px' });
  gridObserver.observe(cells);

  let lastCheck = 0;
  async function refreshCalendar() {
    if (document.hidden || Date.now() - lastCheck < 15 * 60000) return;
    lastCheck = Date.now();
    try {
      const response = await fetch('https://github-contributions-api.jogruber.de/v4/KrishnaG-101?y=last', {
        signal: AbortSignal.timeout(8000), cache: 'no-cache'
      });
      if (!response.ok) return;
      const { contributions: days, total } = await response.json();
      if (!Array.isArray(days) || days.length < 365 || days.length > 372) return;
      const first = Date.parse(days[0].date);
      const end = Date.parse(displayed.start) + (displayed.counts.length - 1) * dayMs;
      const lastDay = first + (days.length - 1) * dayMs;
      if (!Number.isFinite(first) || lastDay < end || lastDay > Date.now() + dayMs) return;
      if (!days.every((day, i) => day.date === new Date(first + i * dayMs).toISOString().slice(0, 10) &&
        Number.isSafeInteger(day.count) && day.count >= 0 &&
        Number.isInteger(day.level) && day.level >= 0 && day.level <= 4 &&
        (day.level === 0) === (day.count === 0))) return;
      if (days.reduce((sum, day) => sum + day.count, 0) !== total?.lastYear) return;
      const start = days[0].date;
      const counts = days.map(day => day.count);
      const levels = days.map(day => day.level);
      if (start !== displayed.start || counts.join() !== displayed.counts.join() || levels.join() !== displayed.levels.join()) {
        if (cells.matches(':focus-within')) return;
        calendar({ start, counts, levels });
      }
      $('#calendar-source').textContent = 'Public calendar · GitHub';
    } catch {
      // Keep the dated local calendar if the public mirror is unavailable.
    }
  }
  refreshCalendar();
  document.addEventListener('visibilitychange', refreshCalendar);
})();
