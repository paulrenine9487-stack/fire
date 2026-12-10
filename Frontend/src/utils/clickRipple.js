/**
 * Triggers a clean ripple animation on the clicked interactive element.
 */
export function triggerClickRipple(event) {
  const el = event?.currentTarget;
  if (!el) return;

  const rect = el.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "ecom-ripple-dot";
  ripple.style.left = `${event.clientX - rect.left}px`;
  ripple.style.top = `${event.clientY - rect.top}px`;

  el.appendChild(ripple);
  setTimeout(() => {
    ripple.remove();
  }, 560);
}
