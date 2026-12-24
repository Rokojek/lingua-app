/** Ref for a result that just appeared: scrolls it out from under the bottom buttons. */
export const showWhole = (element: HTMLElement | null) =>
  element?.scrollIntoView({ block: "nearest" });
