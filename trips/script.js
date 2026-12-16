// VECTOR Rail · Intercity trains — zero dependencies.
// The markup in index.html is Mina and Alex Park's trip Northport → Westhaven on Sat, Dec 19, 2026; window.VR_DATA holds
// the per-train, per-coach texts the screens swap in (written by the same build as the markup).
// Departures: pick a train — the amber line leaves one branch and grows along the other, its via station opens a callout.
// Seats: pick a coach — the plan folds and reopens in that coach's layout (2+2 Standard, 2+1 First).
// Tickets: pick a passenger — their ticket comes out from under the stack and lands in front.
// Departures in the sidebar starts over.
;(() => {
  'use strict';

  const mount = (root) => {
    const D = window.VR_DATA;
    const q = (s, el = root) => el.querySelector(s), qa = (s, el = root) => [...el.querySelectorAll(s)];
    const view = v => q(`.vr-view[data-v="${v}"]`);
    const START = q('.vr-dep').dataset.sel, COACH0 = q('.vr-seats').dataset.coach, FRONT0 = q('.vr-tix').dataset.front;
    const st = { view: null, train: START, coach: COACH0, front: FRONT0 };
    let timers = [];
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const run = (el, cls = 'is-swap') => { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); };
    const text = (sel, s) => qa(sel).forEach(el => { el.textContent = s; });

    // ——— Departures ———
    const train = (k, animate = true) => {
      if (k === st.train && animate) return;
      const t = D.trains[k], prevLine = st.train && D.trains[st.train].line;
      st.train = k;
      qa('.vr-tc').forEach(c => { const on = c.dataset.train === k; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      // the amber line: the old branch fades, the new one is drawn from Northport
      qa('.vr-sel').forEach(p => {
        const on = p.dataset.selLine === t.line;
        p.classList.toggle('is-off', !on);
        p.classList.remove('is-draw');
        if (on && animate && t.line !== prevLine) run(p, 'is-draw');
      });
      // stations of the chosen line light up with this train's times; its via station gets the callout
      qa('.vr-st').forEach(g => {
        const key = g.dataset.st, time = t.st[key];
        g.classList.toggle('is-on', !!time);
        g.classList.toggle('has-call', key === D.photo[t.line][1].toLowerCase().replace(' ', '-'));
        q('[data-st-t]', g).textContent = time || '';
      });
      qa('.vr-pin').forEach(pin => {
        const on = pin.dataset.pin === t.line;
        pin.classList.toggle('is-on', on);
        pin.classList.remove('is-arrive');
        if (on && animate && t.line !== prevLine) { pin.style.setProperty('--arrive', `${Math.round(D.bay * 1250) - 160}ms`); run(pin, 'is-arrive'); }
      });
      qa('[data-pin-t]').forEach(el => { el.textContent = el.dataset.pinT === t.line ? t.pin : ''; });   // the hidden callout keeps no stale time
      text('[data-sel-k]', k); text('[data-sel-v]', t.via);
      text('[data-stops-k]', k); text('[data-stops-p]', t.sub); text('[data-stops-price]', t.price);
      const line = q('[data-stops]');
      line.innerHTML = t.stops;
      [...line.children].forEach((li, i) => li.style.setProperty('--ld', `${i * 30}ms`));
      const [img, name, sub] = D.photo[t.line], ph = q('[data-photo]');
      if (!ph.getAttribute('src').endsWith(`${img}.jpg`)) { ph.setAttribute('src', ph.getAttribute('src').replace(/[^/]+\.jpg$/, `${img}.jpg`)); ph.alt = `${name} station`; if (animate) run(ph); }
      text('[data-photo-n]', name); text('[data-photo-s]', sub);
      if (animate) { run(line); run(q('[data-sel-chip]')); }
    };

    // ——— Seats ———
    qa('.vr-plan').forEach(pl => [...pl.children].forEach((row, i) => row.style.setProperty('--sd', `${i * 14}ms`)));
    const coach = (n, animate = true) => {
      if (!D.plan[n] || (n === st.coach && animate)) return;
      const prev = q(`.vr-plan[data-plan="${st.coach}"]`), next = q(`.vr-plan[data-plan="${n}"]`);
      st.coach = n;
      qa('.vr-coach').forEach(c => { const on = c.dataset.coach === n; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      qa('.vr-plan').forEach(pl => pl.classList.remove('is-cur', 'is-leave', 'is-open'));
      next.classList.add('is-cur');
      if (animate && prev !== next) {
        prev.classList.add('is-leave');
        later(() => prev.classList.remove('is-leave'), 420);
        run(next, 'is-open');
        later(() => next.classList.remove('is-open'), 900);
      }
      const p = D.plan[n], c = D.cls[D.coaches[n].cls];
      text('[data-plan-h]', p.h); text('[data-plan-p]', p.p);
      q('.vr-seats').dataset.coach = n;
      const cab = q('[data-cabin]');
      if (!cab.getAttribute('src').endsWith(`${c.img}.jpg`)) { cab.setAttribute('src', cab.getAttribute('src').replace(/[^/]+\.jpg$/, `${c.img}.jpg`)); cab.alt = `${D.coaches[n].cls} class interior`; if (animate) run(cab); }
      text('[data-cabin-c]', c.title);
      text('[data-cinfo-h]', `${D.coaches[n].cls} class`); text('[data-cinfo-p]', c.sub); text('[data-cinfo-price]', c.price);
      q('[data-feats]').innerHTML = c.feats.map(f => `<li>${f}</li>`).join('');
      if (animate) { run(q('[data-cabin-c]')); run(q('[data-feats]')); }
    };

    // ——— Tickets ———
    const front = (key, animate = true) => {
      if (key === st.front && animate) return;
      st.front = key;
      qa('.vr-px').forEach(b => { const on = b.dataset.pax === key; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      qa('.vr-tk').forEach(tk => {
        const on = tk.dataset.ticket === key;
        tk.classList.remove('is-to-back', 'is-to-front');
        if (animate && tk.classList.contains('is-front') !== on) {
          tk.classList.add(on ? 'is-to-front' : 'is-to-back');
          later(() => tk.classList.remove('is-to-back', 'is-to-front'), 340);
        }
        tk.classList.toggle('is-front', on); tk.classList.toggle('is-back', !on);
      });
      q('.vr-tix').dataset.front = key;
    };

    // a new section: the old one fades in 0.2 s, the new one's blocks rise with shrinking gaps
    const go = (v, enter = true) => {
      if (v === st.view && enter) return;
      const prev = st.view && view(st.view), next = view(v);
      st.view = v;
      qa('.vr-view').forEach(e => e.classList.toggle('is-on', e === next));
      qa('[data-nav]').forEach(b => b.setAttribute('aria-current', b.dataset.nav === v ? 'page' : 'false'));
      if (enter && prev && prev !== next) {
        prev.classList.add('is-out');
        later(() => prev.classList.remove('is-out'), 220);
        run(next, 'is-enter');
        later(() => next.classList.remove('is-enter'), 900);
      }
    };

    const reset = () => {
      timers.forEach(clearTimeout); timers = [];
      qa('.is-out, .is-enter, .is-swap, .is-draw, .is-arrive, .is-leave, .is-open, .is-to-back, .is-to-front')
        .forEach(e => { e.classList.remove('is-out', 'is-enter', 'is-swap', 'is-draw', 'is-arrive', 'is-leave', 'is-open', 'is-to-back', 'is-to-front'); if (!e.classList.length) e.removeAttribute('class'); });   // the photos had no class at the start
      st.train = null; train(START, false);
      st.coach = null; coach(COACH0, false);
      st.front = null; front(FRONT0, false);
      st.view = null; go('departures', false);
    };

    root.addEventListener('click', e => {
      const t = e.target;
      const nav = t.closest('[data-nav]');
      if (nav) {
        e.preventDefault();
        if (nav.dataset.nav === 'departures') {   // Departures starts over: VR102, Coach 03, Alex's ticket in front
          const was = st.view;
          reset();
          if (was && was !== 'departures') { const p = view(was); p.classList.add('is-on', 'is-out'); later(() => p.classList.remove('is-on', 'is-out'), 220); }
          const d = view('departures'); run(d, 'is-enter'); later(() => d.classList.remove('is-enter'), 760);   // the rise ends by 0.55 s: drop its layer so the screen settles to the very first frame
          return;
        }
        return go(nav.dataset.nav);
      }
      const tc = t.closest('[data-train]'); if (tc) return train(tc.dataset.train);
      const c = t.closest('.vr-coach'); if (c && !c.disabled) return coach(c.dataset.coach);
      const px = t.closest('[data-pax]'); if (px) return front(px.dataset.pax);
    });

    const gaps = k => Math.round(120 * (1 - Math.pow(.62, k))) + 'ms';
    qa('.vr-view').forEach(v => [...v.children].forEach((c, k) => c.style.setProperty('--rd', gaps(k))));
    reset();
    root.vr = { go, train, coach, front, reset, state: st };
  };

  document.querySelectorAll('.vr[data-live]').forEach(mount);
})();
