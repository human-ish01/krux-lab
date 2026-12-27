// The notes drawer: what each idea really means, in plain words, and a page for the reader's own.
const KEY = 'computing.notes.1';
export const NOTES = `
<header><h2>Notes</h2><button id="notes-x">Close</button></header>
<h3>What does computing mean?</h3>
<p>Something goes in. Small, simple steps change it. Something comes out. That is all of it.</p>
<table><tr><th></th><th>Then, 1946</th><th>Now, your phone</th></tr>
<tr><td>Goes in</td><td>Holes in a paper card</td><td>Your finger, your voice</td></tr>
<tr><td>Steps</td><td>Glass tubes, counting</td><td>Billions of tiny switches, adding</td></tr>
<tr><td>Comes out</td><td>Holes in a new card</td><td>Light on the screen, sound</td></tr></table>
<h3>A number can be a place</h3>
<p>On the card, a number is <b>where the hole is</b>. On the panel, it is <b>which lamp glows</b>. The machine never sees “7”. It only has a thing in the seventh place.</p>
<h3>Electricity that controls electricity</h3>
<p>A finger can move a switch. But then a person must stand there. In the glass tube, a small charge on the net stops a bigger flow. So <b>one switch can move the next</b>, and nobody has to touch it.</p>
<h3>A flight is only adding</h3>
<p>Height grows by the speed. Speed shrinks by the pull of the Earth. Do it again and again, and you get the curve of a real throw.</p>
<h3>The cables were the program</h3>
<p>Which box adds into which box? The cables say so. A new question meant new cables, and that could take days.</p>
<h3>Build the smallest one, in 30 minutes</h3>
<p>In 1937 George Stibitz made an adder on his kitchen table, with two telephone relays, bulbs, a battery and strips of a tobacco tin. Yours needs 2 slide switches with six pins (DPDT), 2 LEDs, 2 resistors of 470 ohm, a 9V battery and wires. Up means 1, down means 0.</p>
<ul><li><b>Light 1, exactly one is up.</b> Battery + to A’s middle pin. A’s up pin to B’s down pin, A’s down pin to B’s up pin. B’s middle pin to a resistor, the LED, then battery −.</li>
<li><b>Light 2, both are up.</b> Use the second row of pins. Battery + to A’s middle pin. A’s up pin to B’s middle pin. B’s up pin to a resistor, the LED, then battery −.</li></ul>
<table><tr><th>A</th><th>B</th><th>Light 2</th><th>Light 1</th><th>Means</th></tr><tr><td>0</td><td>0</td><td>off</td><td>off</td><td>0</td></tr><tr><td>1</td><td>0</td><td>off</td><td>on</td><td>1</td></tr><tr><td>0</td><td>1</td><td>off</td><td>on</td><td>1</td></tr><tr><td>1</td><td>1</td><td>on</td><td>off</td><td>2</td></tr></table>
<h3>My notes</h3>
<textarea id="mine" aria-label="My notes" placeholder="Write it in your own words."></textarea>
<p class="small" id="saved">Saved in this browser only.</p><button id="copy">Copy my notes</button>
<h3>What is real here, and what is simpler</h3>
<p class="small">Real: 40 panels along three walls, ten columns of ten counting places on a number box, IBM cards for input and output, cables as the program, and about 5,000 additions a second. Simpler: where each switch sits, the names on the three boxes, how numbers below zero are shown (the real one used a trick with nines), and a flight without air. Checked with the US Army’s ENIAC history and Presper Eckert’s Smithsonian interview, December 2026.</p>`;

export function setupNotes(box, btn) {
  box.innerHTML = NOTES;
  const t = box.querySelector('#mine'), open = (on) => { box.hidden = !on; btn.setAttribute('aria-expanded', on); (on ? box.querySelector('#notes-x') : btn).focus({ preventScroll: true }); };
  try { t.value = localStorage.getItem(KEY) || ''; } catch {}
  const hot = window.claude?.hot;
  const early = (d) => { if (d?.mine && !t.value) t.value = d.mine; };
  hot?.ready ? hot.ready(early) : early(hot?.data);
  t.oninput = () => { try { localStorage.setItem(KEY, t.value); } catch { box.querySelector('#saved').textContent = 'This browser will not save it. Copy it before you leave.'; } };
  btn.onclick = () => open(box.hidden);
  box.querySelector('#notes-x').onclick = () => open(false);
  box.querySelector('#copy').onclick = async (e) => { try { await navigator.clipboard.writeText(t.value); e.target.textContent = 'Copied'; } catch { t.select(); e.target.textContent = 'Press Ctrl+C'; } setTimeout(() => (e.target.textContent = 'Copy my notes'), 1600); };
  addEventListener('keydown', (e) => e.key === 'Escape' && !box.hidden && open(false));
  return { mine: () => t.value };
}
