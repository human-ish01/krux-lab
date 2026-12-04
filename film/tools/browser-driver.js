// Development only: plays a chapter automatically in the browser to catch errors.
// In the browser console (or a test script), after the page has loaded:
//   const d = await import(location.origin + '/tools/browser-driver.js');
//   d.unfreeze();                 // background tab: drive frames with a timer
//   window.__result = 'running'; d.drive(300).then((r) => (window.__result = r));
// It presses Next, picks the first prediction, presses the main button (and every
// third time a "continue"-like one), closes physics pages after a moment, and
// reports when the chapter changes, an error card appears, or nothing moves for
// ~24 s (usually a task that needs a person).

export function unfreeze() {
  window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16);
  window.film.kick();
}

export async function drive(maxSec = 240, { onStuck = null } = {}) {
  const F = window.film;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const vis = (s) => !document.querySelector(s).classList.contains('hidden');
  const log = [];
  let last = '';
  let same = 0;
  let clicks = 0;
  const start = performance.now();
  const act0 = F.director.current;
  const errs = () => [...document.querySelectorAll('.toast')].filter((t) => /broke/i.test(t.textContent)).map((t) => t.textContent);
  while (performance.now() - start < maxSec * 1000) {
    if (window.__stop) return { stopped: true };
    if (F.director.current !== act0) return { done: true, secs: Math.round((performance.now() - start) / 1000), log: log.slice(-5), errs: errs() };
    if (errs().length) return { error: errs(), log: log.slice(-6) };
    if (F.blackboard.isOpen) {
      await sleep(1500);
      log.push('lesson: ' + F.blackboard.openId);
      F.blackboard.close();
      await sleep(800);
      continue;
    }
    if (vis('#choices') && !document.querySelector('#choices .picked')) {
      const o = document.querySelector('#choices .opt');
      if (o) {
        log.push('choice');
        o.click();
      }
    } else if (vis('#actions')) {
      const b = [...document.querySelectorAll('#actions button')];
      clicks++;
      const cont = b.find((x) => /done|continue|credits|next|last chapter|epilogue|move on|finish|enough|story/i.test(x.textContent));
      const pick = (clicks % 3 === 0 && cont) || b[b.length - 1];
      log.push('btn: ' + pick.textContent.trim());
      pick.click();
    } else F.advance();
    await sleep(300);
    const cur =
      document.querySelector('#dialogue .line').textContent +
      '|' +
      (vis('#story-card') ? document.querySelector('#story-card .body').textContent.slice(-50) : '') +
      (vis('#actions') ? 'A' : '') +
      (vis('#choices') ? 'C' : '');
    if (cur === last) same++;
    else {
      same = 0;
      last = cur;
      log.push('> ' + cur.slice(0, 90));
    }
    if (same > 80) {
      if (onStuck && onStuck(cur)) {
        same = 0;
        continue;
      }
      return { stuck: cur, log: log.slice(-6) };
    }
  }
  return { timeout: true, last, log: log.slice(-6) };
}
