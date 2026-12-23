export function focusSentence(): void {
  const active = document.activeElement as HTMLElement | null;
  if (active?.id === "name-input") return;
  if (active?.closest(".lang-toggle") || active?.closest(".victory__actions")) return;
  const input = document.getElementById("type-input") as HTMLInputElement | null;
  input?.focus({ preventScroll: true });
}
