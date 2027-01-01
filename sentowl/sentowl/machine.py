"""Talks to the Arduino over USB: sends R/S/F/N, reads "CYCLE n" as the true count."""
import threading
import time


class ArduinoLink:
    def __init__(self, port):
        import serial  # pyserial
        self.ser = serial.Serial(port, 9600, timeout=1)
        time.sleep(2)  # the Uno restarts when the port opens
        self.true_cycles = 0
        self.state = "RUN"
        self.on_cycle = None  # optional callback
        threading.Thread(target=self._read, daemon=True).start()

    def _read(self):
        while True:
            try:
                line = self.ser.readline().decode(errors="ignore").strip()
            except Exception:
                time.sleep(1)
                continue
            if line.startswith("CYCLE"):
                self.true_cycles += 1
                if self.on_cycle:
                    self.on_cycle()
            elif line.startswith("STATE"):
                self.state = line.split()[-1]

    def send(self, cmd):
        self.ser.write(cmd.upper()[:1].encode())


class NoMachine:
    """Used when no Arduino is plugged in. Buttons just do nothing."""
    true_cycles = None
    state = "unknown"
    on_cycle = None

    def send(self, cmd):
        pass
