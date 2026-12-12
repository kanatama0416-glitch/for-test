// Keep the original SelectType frame alive so its submitted date and time survive.
(() => {
  const originalTitle = document.title;
  let active = null;
  const calendars = document.querySelectorAll('.preview-calendar iframe');

  // Let the page scroll until the visitor interacts with a booking frame.
  function syncFrameScrolling() {
    calendars.forEach(frame => {
      const enabled = frame === document.activeElement || frame === active?.frame;
      const mode = enabled ? 'auto' : 'no';
      if (frame.scrolling !== mode) frame.scrolling = mode;
    });
  }
  syncFrameScrolling();
  window.addEventListener('blur', () => setTimeout(syncFrameScrolling, 0));
  window.addEventListener('focus', () => setTimeout(syncFrameScrolling, 0));
  document.addEventListener('focusin', syncFrameScrolling);
  document.addEventListener('pointerdown', () => setTimeout(syncFrameScrolling, 0));

  function leave() {
    if (!active) return;
    const { section, view, frame, title } = active;
    active = null;
    view.classList.remove('booking-page');
    document.documentElement.classList.remove('booking-open');
    document.title = originalTitle;
    frame.title = title;
    history.replaceState(null, '', '#' + section.id);
    section.scrollIntoView();
    section.querySelector('h3').focus({ preventScroll: true });
    syncFrameScrolling();
    frame.src = frame.getAttribute('src');
  }

  document.querySelectorAll('.preview-calendar').forEach(section => {
    const view = section.querySelector('.month-view');
    const frame = view.querySelector('iframe');
    const title = frame.title;
    const heading = section.querySelector('h3');
    heading.tabIndex = -1;
    const bar = document.createElement('div');
    bar.className = 'booking-bar';
    const back = document.createElement('button');
    back.type = 'button';
    back.textContent = '‹ カレンダーに戻る';
    back.addEventListener('click', leave);
    const name = document.createElement('strong');
    name.textContent = heading.textContent + 'の予約';
    bar.append(back, name);
    view.prepend(bar);

    // The calendar updates in place until SelectType loads the next document.
    let ready = false;
    frame.addEventListener('load', () => {
      syncFrameScrolling();
      if (!ready) {
        ready = true;
        return;
      }
      if (active || document.activeElement !== frame) return;
      active = { section, view, frame, title };
      const route = '#reserve-' + section.id.slice('calendar-'.length);
      history.pushState(null, '', route);
      document.title = name.textContent + ' | CERABO KUTANI';
      frame.title = name.textContent;
      view.classList.add('booking-page');
      document.documentElement.classList.add('booking-open');
    });
  });
  window.addEventListener('popstate', () => {
    if (active && !location.hash.startsWith('#reserve-')) leave();
  });
})();
