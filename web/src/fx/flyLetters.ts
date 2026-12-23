import { prefersReducedMotion } from "./motion";
import { spawnSparks } from "./particles";

export function flyLetters(letters: string[], target: HTMLElement | null, color: string): void {
  if (prefersReducedMotion() || !target) return;
  const tr = target.getBoundingClientRect();
  letters.forEach((ch, idx) => {
    const src = document.querySelector(`.tile[data-letter="${ch}"]`);
    if (!src) return;
    const sr = src.getBoundingClientRect();
    const tx = tr.left + Math.min(tr.width - 18, 12 + idx * (tr.width / Math.max(letters.length, 1)));
    const ty = tr.top + tr.height / 2 - 17;
    const clone = document.createElement("span");
    clone.className = "flying-tile";
    clone.textContent = ch.toUpperCase();
    clone.style.left = `${sr.left}px`;
    clone.style.top = `${sr.top}px`;
    document.body.appendChild(clone);
    const dx = tx - sr.left;
    const dy = ty - sr.top;
    const arc = Math.min(92, Math.max(36, Math.hypot(dx, dy) * 0.25));
    const rot = (idx % 2 === 0 ? -1 : 1) * 10;
    const anim = clone.animate(
      [
        { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1 },
        {
          transform: `translate(${dx * 0.5}px, ${dy * 0.5 - arc}px) scale(1.18) rotate(${rot}deg)`,
          opacity: 1,
          offset: 0.45,
        },
        { transform: `translate(${dx}px, ${dy}px) scale(0.75) rotate(0deg)`, opacity: 0.2 },
      ],
      {
        duration: 380,
        delay: idx * 35,
        easing: "cubic-bezier(0.16, 0.84, 0.34, 1)",
        fill: "forwards",
      },
    );
    anim.onfinish = () => {
      clone.remove();
      spawnSparks(tx + 17, ty + 17, color, 5);
    };
  });
}

export function pulseTile(letter: string, cls: string): void {
  if (prefersReducedMotion()) return;
  const el = document.querySelector(`.tile[data-letter="${letter}"]`);
  if (!el) return;
  el.classList.remove("is-squish", "is-refund", "is-deny");
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
}
