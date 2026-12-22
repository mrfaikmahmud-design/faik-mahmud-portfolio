import type { MouseEvent } from "react";

export function navigateDocument(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.altKey ||
    event.ctrlKey ||
    event.shiftKey ||
    (event.currentTarget.target && event.currentTarget.target !== "_self")
  ) {
    return;
  }

  event.preventDefault();
  window.location.assign(event.currentTarget.href);
}