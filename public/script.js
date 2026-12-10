/* ==========================================================================
   VMM-01 — Simulation logic
   Everything here is a SIMULATION. No real money is created, stored or moved.

   Model of one cycle:
     gross output  = the denomination chosen by the operator
     reserve share = REINVEST_RATE of the output, returned to the loop
     surplus       = the remainder, credited to the operator
   ========================================================================== */

"use strict"; // Strict mode catches common mistakes early.

/* ---------- 1. Configuration ----------
   Constants are grouped at the top so they are easy to find and tune. */
const CONFIG = {
  storageKey: "vmm01.state.v1", // Bump the version if the saved shape changes.
  reinvestRate: 0.2,            // 20% of each cycle feeds the loop.
  maxLogLines: 8,               // Telemetry lines kept on screen.
  ledFlashMs: 250,              // How long the LED stays lit per cycle.
};

/* ---------- 2. DOM references ----------
   Looked up once, then reused. Keeping them together makes it clear
   which HTML ids this script depends on. */
const els = {
  surplus: document.getElementById("surplus"),
  reserve: document.getElementById("reserve"),
  cycles: document.getElementById("cycles"),
  denomination: document.getElementById("denomination"),
  run: document.getElementById("run"),
  reset: document.getElementById("reset"),
  led: document.getElementById("led"),
  telemetry: document.getElementById("telemetry"),
  year: document.getElementById("year"),
};

/* ---------- 3. State ---------- */
const EMPTY_STATE = { surplus: 0, reserve: 0, cycles: 0 };
let state = loadState();

/* ---------- 4. Formatting helper ---------- */
const numberFormat = new Intl.NumberFormat("en-US");

/** Formats a number as a Simulated Liquidity Unit amount, e.g. "SLU 1,000". */
function formatSLU(amount) {
  return `SLU ${numberFormat.format(amount)}`;
}

/* ---------- 5. Persistence ----------
   localStorage can be unavailable (private mode, blocked storage),
   so every access is wrapped in try/catch and fails gracefully. */

/** Reads the saved state, or returns a fresh one if missing or invalid. */
function loadState() {
  try {
    const raw = localStorage.getItem(CONFIG.storageKey);
    if (!raw) return { ...EMPTY_STATE };

    const parsed = JSON.parse(raw);
    const isValid = ["surplus", "reserve", "cycles"].every(
      (key) => Number.isFinite(parsed[key]) && parsed[key] >= 0
    );
    return isValid ? parsed : { ...EMPTY_STATE };
  } catch {
    return { ...EMPTY_STATE };
  }
}

/** Saves the current state. Failure is non-fatal: the simulation still runs. */
function saveState() {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(state));
  } catch {
    /* Storage unavailable: continue without persistence. */
  }
}

/* ---------- 6. Rendering ---------- */

/** Copies the current state into the page. */
function render() {
  els.surplus.textContent = formatSLU(state.surplus);
  els.reserve.textContent = formatSLU(state.reserve);
  els.cycles.textContent = numberFormat.format(state.cycles);
}

/**
 * Appends a line to the telemetry feed and trims old lines.
 * textContent (never innerHTML) is used so no markup can ever be injected.
 */
function logEvent(message) {
  const line = document.createElement("p");
  line.textContent = message;
  els.telemetry.appendChild(line);

  while (els.telemetry.children.length > CONFIG.maxLogLines) {
    els.telemetry.removeChild(els.telemetry.firstChild);
  }
}

/** Lights the status LED briefly. */
function flashLed() {
  els.led.classList.add("active");
  setTimeout(() => els.led.classList.remove("active"), CONFIG.ledFlashMs);
}

/* ---------- 7. Actions ---------- */

/** Executes one simulated cycle using the selected denomination. */
function executeCycle() {
  const output = Number(els.denomination.value);

  // Math.floor keeps every amount a whole number.
  const reserveShare = Math.floor(output * CONFIG.reinvestRate);
  const surplusShare = output - reserveShare;

  state.reserve += reserveShare;
  state.surplus += surplusShare;
  state.cycles += 1;

  saveState();
  render();
  flashLed();

  const cycleId = String(state.cycles).padStart(5, "0");
  logEvent(
    `[${cycleId}] CYCLE OK · +${formatSLU(surplusShare)} surplus · +${formatSLU(reserveShare)} reserve`
  );
}

/** Returns the simulation to its initial state. */
function resetSystem() {
  state = { ...EMPTY_STATE };
  saveState();
  render();
  logEvent("[----] SYSTEM RESET · all counters cleared");
}

/* ---------- 8. Event wiring ---------- */
els.run.addEventListener("click", executeCycle);
els.reset.addEventListener("click", resetSystem);

// Space bar shortcut. It only fires when nothing interactive has focus;
// otherwise a focused button would run the cycle twice (click + key).
document.addEventListener("keydown", (event) => {
  if (event.code === "Space" && event.target === document.body) {
    event.preventDefault(); // Stops the page from scrolling.
    executeCycle();
  }
});

/* ---------- 9. Startup ---------- */
els.year.textContent = new Date().getFullYear();
render();
logEvent("[----] SYSTEM ONLINE · simulation module ready");
