let shakeTimer = 0;
let strobeTimer = 0;
let flashTimer = 0;

function shell(): HTMLElement | null {
  return document.querySelector(".app-shell");
}

export function shakeScreen(big: boolean): void {
  const node = shell();
  if (!node) return;
  node.classList.remove("is-screen-shake", "is-big-shake");
  void node.offsetWidth;
  node.classList.add(big ? "is-big-shake" : "is-screen-shake");
  window.clearTimeout(shakeTimer);
  shakeTimer = window.setTimeout(() => {
    node.classList.remove("is-screen-shake", "is-big-shake");
  }, big ? 360 : 120);
}

export function pulseStrobe(ms = 900): void {
  const node = shell();
  if (!node) return;
  node.classList.remove("is-strobe");
  void node.offsetWidth;
  node.classList.add("is-strobe");
  window.clearTimeout(strobeTimer);
  strobeTimer = window.setTimeout(() => node.classList.remove("is-strobe"), ms);
}

export function flashOverlay(ms = 720): void {
  const host = document.querySelector(".fx-layer");
  if (!host) return;
  let flash = host.querySelector(".strobe-flash") as HTMLElement | null;
  if (!flash) {
    flash = document.createElement("div");
    flash.className = "strobe-flash";
    host.appendChild(flash);
  }
  flash.classList.remove("is-playing");
  void flash.offsetWidth;
  flash.classList.add("is-playing");
  window.clearTimeout(flashTimer);
  flashTimer = window.setTimeout(() => flash?.classList.remove("is-playing"), ms);
}

export function clearShake(): void {
  window.clearTimeout(shakeTimer);
  window.clearTimeout(strobeTimer);
  window.clearTimeout(flashTimer);
  shell()?.classList.remove("is-screen-shake", "is-big-shake", "is-strobe");
  document.querySelector(".strobe-flash")?.classList.remove("is-playing");
}
