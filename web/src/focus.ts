export function yieldsSentenceFocus(): boolean {
  const active = document.activeElement as HTMLElement | null;
  if (!active) return false;
  if (active.id === "name-input" || active.id === "name-input-bar") return true;
  if (active.closest(".card-filter")) return true;
  if (active.closest(".lang-toggle") || active.closest(".gate-lang") || active.closest(".victory__actions")) return true;
  if (active.closest(".name-gate")) return true;
  return false;
}

export function focusSentence(): void {
  if (yieldsSentenceFocus()) return;
  const input = document.getElementById("type-input") as HTMLInputElement | null;
  input?.focus({ preventScroll: true });
}

export function takeSentenceFocus(): void {
  const input = document.getElementById("type-input") as HTMLInputElement | null;
  input?.focus({ preventScroll: true });
}
