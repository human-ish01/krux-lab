// SentOwl desk "machine"
// ---------------------------------------------------------------
// The servo is a tiny press. Every few seconds it swings out and
// pushes one part (a bottle cap) off the ledge into the tray.
// The LED module is the machine's light:
//   ON steady  = running
//   blinking   = stopped
//
// The PC can control it over the USB cable (Serial, 9600):
//   R = run      S = stop      F = slow (double cycle time)
//   N = normal speed
//
// Every push, the Uno prints "CYCLE <number>". The PC uses this as
// the TRUE count, to check how often the camera count is right.
//
// Wiring (see README):
//   SG90 brown  -> GND      SG90 red -> 5V      SG90 orange -> pin 9
//   LED module "S" -> pin 13   middle "-" -> GND   "+" -> leave empty
//   (pins are printed S, -, + on the back of the board)
// ---------------------------------------------------------------
#include <Servo.h>

const int SERVO_PIN = 9;
const int LIGHT_PIN = 13;

const int REST_ANGLE = 20;    // arm waiting
const int PUSH_ANGLE = 110;   // arm pushed out
const unsigned long NORMAL_CYCLE_MS = 6000;

Servo arm;
bool running = true;
unsigned long cycleMs = NORMAL_CYCLE_MS;
unsigned long lastPush = 0;
unsigned long cycles = 0;

void setup() {
  Serial.begin(9600);
  pinMode(LIGHT_PIN, OUTPUT);
  arm.attach(SERVO_PIN);
  arm.write(REST_ANGLE);
  delay(500);
  Serial.println("READY");
  lastPush = millis();
}

void push() {
  // Swing out slowly enough that the camera sees it, then come back.
  for (int a = REST_ANGLE; a <= PUSH_ANGLE; a += 3) { arm.write(a); delay(8); }
  delay(250);
  for (int a = PUSH_ANGLE; a >= REST_ANGLE; a -= 3) { arm.write(a); delay(8); }
  cycles++;
  Serial.print("CYCLE ");
  Serial.println(cycles);
}

void readCommands() {
  while (Serial.available()) {
    char c = toupper(Serial.read());
    if (c == 'R') { running = true;  lastPush = millis(); Serial.println("STATE RUN"); }
    if (c == 'S') { running = false; Serial.println("STATE STOP"); }
    if (c == 'F') { cycleMs = NORMAL_CYCLE_MS * 2; Serial.println("SPEED SLOW"); }
    if (c == 'N') { cycleMs = NORMAL_CYCLE_MS;     Serial.println("SPEED NORMAL"); }
  }
}

void loop() {
  readCommands();
  unsigned long now = millis();

  if (running) {
    digitalWrite(LIGHT_PIN, HIGH);
    if (now - lastPush >= cycleMs) {
      lastPush = now;
      push();
    }
  } else {
    digitalWrite(LIGHT_PIN, (now / 400) % 2);  // blink = stopped
  }
}
