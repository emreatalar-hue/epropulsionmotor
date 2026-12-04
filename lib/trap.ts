/** Açık pencere (modal) içinde Tab / Shift+Tab ile odağın dışarı çıkmasını engeller. */
export function trapTab(e: KeyboardEvent, root: Element | null | undefined) {
  if (e.key !== 'Tab' || !root) return;
  const els = [...root.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])')]
    .filter((x) => x.offsetParent !== null || x === document.activeElement);
  if (!els.length) return;
  const first = els[0], last = els[els.length - 1];
  const a = document.activeElement as HTMLElement | null;
  if (e.shiftKey && (a === first || !root.contains(a))) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && (a === last || !root.contains(a))) { e.preventDefault(); first.focus(); }
}
