// Remove only the pre-release keys from this origin. Release saves use a
// separate namespace, even if an old tab writes after the first visit.
(() => {
  const keys = new Set([
    "sr4.season01.account", "sr4.season01.run", "sr4.season01.pending",
    "sr.flight.classic"
  ]);
  const prefixes = [
    "sr.release1.", "sr4.a194.", "sr.fly.run.", "sr.fly.badges.", "sr.shift.run.",
    "sr.shift.medals.", "sr.endless.1."
  ];
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && (keys.has(key) || prefixes.some(prefix => key.startsWith(prefix)))) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // Storage may be disabled. Never block startup or fall back to old keys.
  }
})();
