# SentOwl desk prototype

A tiny factory on your desk, watched by a camera, with no part labelling.

```
 [Uno + servo "machine"]  →  [Oppo camera via DroidCam]  →  [Your PC = the edge box]
   pushes a cap every 6 s        sees the motion                counts, times, status,
   LED = machine light                                          alert, AI "why", API
                                                                      ↓
                                                     http://localhost:8000  (floor TV)
```

You can try everything **before touching any hardware**:

```
python run.py --demo
```

Then open http://localhost:8000. A pretend press pushes a cap every 6 seconds. Press **Stop machine** and watch it go yellow, then red, then ask the AI why.

---

## Part 1. Set up the PC (one time, about 10 minutes)

Open **PowerShell** in this folder (`krux-lab\sentowl`) and type:

```
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Now run the demo: `python run.py --demo` and open http://localhost:8000.

**Face blur model.** The first run downloads a small face finder (YuNet, about 230 KB) into `models\`. If it can't download, SentOwl pixelates the whole picture instead, so a face never slips through. The screen tells you which mode is on.

### The AI that says "why" (optional, runs on your GPU)

1. Install Ollama from https://ollama.com/download
2. In PowerShell: `ollama pull qwen3-vl:8b`
   - I couldn't open ollama.com from my side to double-check this name. If it says "not found", look at https://ollama.com/search?c=vision, pick a small vision model, and put its name in `config.json` under `"ollama_model"`.
3. That's it. SentOwl calls it only when a station stops.

Without Ollama, everything else still works. The reason just says "Not sure".

To use Claude instead, set `"provider": "claude"` in `config.json`, then run `ant auth login` (or set `ANTHROPIC_API_KEY`). Only the 3 blurred frames are sent.

---

## Part 2. Build the machine (about 20 minutes)

### What you need
- Arduino Uno (the blue CH340 one) + its USB cable
- SG90 servo (the small blue motor with 3 wires)
- HW-489 LED module (the small board with 3 pins)
- Breadboard + 5 jumper wires (male-to-male)
- Bottle caps (5 or more), a small box lid as the **tray**, a piece of cardboard as the **ledge**, tape

### Safety first
- **Unplug the USB cable** while you connect wires. Plug in only when everything is connected.
- Never touch the servo arm while it moves.

### Wiring (5 wires)

| From | To | Why |
|---|---|---|
| Servo **brown** wire | Uno **GND** | the return path for current |
| Servo **red** wire | Uno **5V** | power for the motor |
| Servo **orange** wire | Uno **pin 9** | the "move to this angle" signal |
| LED module pin printed **S** | Uno **pin 13** | on/off signal |
| LED module **middle** pin (printed **−**) | Uno **GND** (the other GND hole) | return path |

The pin printed **+** stays empty. Look at the back of the board: the pins are printed S, −, +.

Tip: the Uno has only one 5V pin. Put the servo's red wire and any other 5V wire in the same breadboard row, then one wire from that row to 5V. Same for GND.

### Upload the code
1. Open **Arduino IDE**. File → Open → `arduino\sentowl_machine\sentowl_machine.ino`
2. Tools → Board → select **Arduino Uno**. Check this: it may still say "Arduino Nano" from before.
3. Tools → Port → select the Uno's **COM** port (for example COM5). Write this number down.
4. Click the **→ Upload** arrow and wait until the bottom of the window says **Done uploading**.
5. Open Tools → **Serial Monitor**, set it to **9600**. Every 6 seconds you should see `CYCLE 1`, `CYCLE 2`…
6. **Close the Serial Monitor** before running SentOwl (only one program can use the port).

### Make the tiny factory
1. Tape the servo to the desk with the arm lying flat.
2. Put the cardboard **ledge** right in front of the arm, at the arm's height.
3. Put the **tray** below the far edge of the ledge.
4. Put one cap on the ledge. When the arm swings, it should push the cap off into the tray.
   - If the arm swings the wrong way, change `REST_ANGLE` and `PUSH_ANGLE` in the sketch (try 160 and 70) and upload again.
5. **You are the operator.** Put a new cap on the ledge after each push.

This is a real test, not a trick. If you walk away, the arm still moves, but no cap falls. The camera sees motion in WORK but none in EXIT, so it counts nothing and the station goes red. That is exactly "operator away" or "material ran out".

---

## Part 3. Point the camera

1. Install **DroidCam** on the Oppo. Phone and PC must be on the **same Wi-Fi**.
2. Open DroidCam on the phone. It shows a **Wi-Fi IP** such as `192.168.1.5` and port `4747`.
3. In `config.json`, set:
   - `"camera": "http://192.168.1.5:4747/video"` (use your phone's IP)
   - `"serial_port": "COM5"` (use your COM number)
4. Fix the phone on a stand looking down at the ledge and tray. **Don't move it after this.**
5. Draw the zones once:
   ```
   python setup_zones.py
   ```
   Drag a box over where the **arm and cap start** (WORK), press Enter. Drag a box over the **tray** (EXIT), press Enter.

## Part 4. Run it

```
python run.py
```

Open http://localhost:8000 on the PC, or on a TV or another phone at `http://<PC's IP>:8000`.

What you'll see:
1. **LEARNING** for the first 5 parts. It learns the normal cycle time by itself, with no setting needed.
2. **RUNNING** (green). The camera count, and next to it what the Arduino says the true count is.
3. Press **Slow down**: **SLOW** (yellow).
4. Stop feeding caps, or press **Stop machine**: yellow, then **STOPPED** (red), a beep, an alert bar, then the AI reason with the 3 blurred frames it looked at.
5. Press **Shift summary**: parts, stops, downtime, reasons, clips.

## Part 5. The data feed (the bigger idea)

The TV page is just one user of the API. Anything else can use the same feed:

| URL | Gives you |
|---|---|
| `GET /api/stations` | live state of every station |
| `GET /api/events?type=stopped` | every stop, with reason and clip |
| `GET /api/summary` | the shift so far |
| `GET /api/stream` | a live push every second (Server-Sent Events) |
| `GET /api/frame.jpg` | latest face-blurred frame |
| `POST /api/machine/stop` | desk demo only: run / stop / slow / normal |

Full interactive docs: http://localhost:8000/docs

---

## Settings you might change (`config.json`)

| Setting | What it does |
|---|---|
| `count_mode` | `"crossing"` = WORK then EXIT counts 1. `"cycle"` = WORK zone busy then quiet counts one machine cycle (for moulding machines where the part falls out of sight) |
| `parts_per_cycle` | in cycle mode: cavities per shot |
| `motion_threshold` | how much of a zone must change to count as "moving" (0.02 = 2%). Raise it if shadows cause false counts |
| `ideal_cycle_s` | leave `null` to learn it, or set the known cycle time |
| `yellow_after`, `red_after` | yellow when the part is 1.5× late, red when 3× late |

## Files

```
run.py              starts everything
setup_zones.py      draw the two zones once
config.json         your settings
sentowl/engine.py   the edge-box loop: camera → motion → count → status → alerts
sentowl/counter.py  motion counting and green/yellow/red rules
sentowl/privacy.py  face blur
sentowl/why.py      the AI "why did it stop" call
sentowl/api.py      the data feed
sentowl/fake.py     pretend camera + machine for --demo
web/tv.html         the floor screen
arduino/            the Uno sketch
data/               events database + stop clips (stays on this PC)
```
