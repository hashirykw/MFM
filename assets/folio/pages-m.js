/* Phones only: long paragraphs show their first lines, and "Read more" opens the whole text in a small pop-up. */
(() => {
  const PHONE = matchMedia('(max-width:600px)');
  const SEL = 'main p.lede, .phero p.lede, .sec-head p, .pt-way p, .changes p.small, .fc-path-k~p';
  const MIN = 150;
  let done = false;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function titleFor(p) {
    const box = p.closest('.pt-way,.card,.changes') || p.closest('.sec-head,.phero,section');
    const h = box && box.querySelector('h1,h2,h3');
    return h ? h.textContent.replace(/\s+/g, ' ').trim() : 'More';
  }
  function wire() {
    if (done || !PHONE.matches) return;
    done = true;
    document.querySelectorAll(SEL).forEach(p => {
      if (p.dataset.mcl || p.closest('form,.modal,.lx-pop,[hidden]')) return;
      if (p.textContent.trim().length < MIN) return;
      p.classList.add('m-cl');
      if (p.scrollHeight <= p.clientHeight + 3) { p.classList.remove('m-cl'); return; }   // it already fits in three lines
      p.dataset.mcl = '1';
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'm-more';
      b.innerHTML = 'Read more <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
      b.addEventListener('click', () => {
        if (window.RA && RA.modal) RA.modal('<div class="m-pop"><h2 id="mTitle">' + esc(titleFor(p)) + '</h2><p>' + p.innerHTML + '</p></div>');
      });
      p.after(b);
    });
  }
  function unwire() {
    if (!done) return; done = false;
    document.querySelectorAll('.m-more').forEach(b => b.remove());
    document.querySelectorAll('[data-mcl]').forEach(p => { p.classList.remove('m-cl'); delete p.dataset.mcl; });
  }
  const go = () => (PHONE.matches ? wire() : unwire());
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  PHONE.addEventListener ? PHONE.addEventListener('change', go) : PHONE.addListener(go);
})();
