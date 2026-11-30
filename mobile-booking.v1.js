// Standalone enhancement shared with the independently maintained Pages homepage.
(() => {
  const root = document.getElementById('root');
  if (!root) return;
  const mobile = matchMedia('(max-width: 767px)');
  const entry = new AbortController();
  const direct = location.hash === '#contact'
    && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward';
  // Never pull a visitor back to the form after they start scrolling or navigating.
  if (direct) {
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange', 'pagehide']) {
      window.addEventListener(event, () => entry.abort(), { passive: true, signal: entry.signal });
    }
  }

  function mount() {
    // The initial SEO HTML also has #contact, but React replaces it with the real form.
    const contact = document.querySelector('#contact');
    const heroLink = document.querySelector('#home a[href="#contact"]');
    if (!contact?.querySelector('form') || !heroLink) return false;

    // Enhance only the floating contact link; keep its accessible name, URL and
    // original text fallback if the local, unmodified LINE brand PNG can't load.
    const line = root.querySelector('a.fixed[aria-label="使用 LINE 聯絡 Hando 神美"]');
    if (line) {
      const icon = new Image();
      icon.alt = '';
      icon.className = 'hando-line-brand-icon';
      icon.onload = () => {
        line.append(icon);
        line.setAttribute('data-hando-line-brand', '');
      };
      icon.src = '/LINE_Brand_icon.png';
    }

    if (direct && !entry.signal.aborted) {
      function align() {
        if (!entry.signal.aborted && location.hash === '#contact') {
          contact.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
      }
      requestAnimationFrame(align);
      const layout = new ResizeObserver(align);
      layout.observe(root);
      entry.signal.addEventListener('abort', () => layout.disconnect(), { once: true });
      function settle() {
        document.fonts.ready.then(() => requestAnimationFrame(() => {
          align();
          entry.abort();
        }));
      }
      if (document.readyState === 'complete') settle();
      else window.addEventListener('load', settle, { once: true, signal: entry.signal });
    }

    const shortcut = document.createElement('a');
    shortcut.id = 'hando-mobile-booking';
    shortcut.href = '#contact';
    shortcut.textContent = '預約顧問展示';
    shortcut.hidden = true;
    document.body.append(shortcut);
    // Move keyboard focus to the section, not an input (no surprise mobile keyboard).
    shortcut.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      contact.tabIndex = -1;
      contact.focus({ preventScroll: true });
    });

    const nav = document.querySelector('header nav');
    const viewport = window.visualViewport;
    let frame = 0;
    function update() {
      frame = 0;
      const editing = document.activeElement?.matches('input:not([type=checkbox]), textarea, select, [contenteditable=true]');
      const keyboard = viewport && innerHeight - viewport.height > 120;
      const show = mobile.matches && !editing && !keyboard
        && heroLink.getBoundingClientRect().bottom <= (nav?.getBoundingClientRect().bottom ?? 0)
        && contact.getBoundingClientRect().top > (viewport?.height ?? innerHeight);
      shortcut.hidden = !show;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    document.addEventListener('focusin', schedule);
    document.addEventListener('focusout', schedule);
    viewport?.addEventListener('resize', schedule);
    mobile.addEventListener('change', schedule);
    new ResizeObserver(schedule).observe(root);
    update();
    return true;
  }

  if (!mount()) {
    const observer = new MutationObserver(() => { if (mount()) observer.disconnect(); });
    observer.observe(root, { childList: true, subtree: true });
  }
})();
