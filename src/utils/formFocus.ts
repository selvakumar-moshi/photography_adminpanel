/** What receives focus inside a form item: text inputs, selects, radios, or an upload area (role=button). */
const FOCUSABLE = "input:not([type='file']):not([disabled]), textarea:not([disabled]), .ant-upload[role='button']";

/** Runs after React and Ant Design have rendered the latest state (e.g. validation messages). */
const afterPaint = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn));

/** Puts the cursor in the first control of a form (e.g. when a form popup opens). */
export const focusFirstField = (container: HTMLElement | null) =>
  afterPaint(() => container?.querySelector<HTMLElement>(FOCUSABLE)?.focus());

/**
 * After a failed submit: scrolls the first form item in error (in on-screen order, so custom fields marked with
 * validateStatus="error" count too) to the middle of its scroll area — the page or a popup — and focuses its control.
 * The item's own message is already shown under it.
 */
export const focusFirstError = (container: HTMLElement | null) =>
  afterPaint(() => {
    const item = container?.querySelector<HTMLElement>(".ant-form-item-has-error");
    if (!item) return;
    item.scrollIntoView({ behavior: "smooth", block: "center" });
    item.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });
  });
