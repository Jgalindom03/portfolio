import { format } from "../i18n/format";

export function initProjectFilter(): void {
  const section = document.querySelector<HTMLElement>(".work-section");
  if (!section) return;
  const cards = [...section.querySelectorAll<HTMLElement>(".project-card")];
  const buttons = [...section.querySelectorAll<HTMLButtonElement>("[data-filter]")];
  const status = section.querySelector<HTMLElement>(".filter-status");

  section.addEventListener("click", (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("[data-filter]");
    if (!button) return;
    const filter = button.dataset.filter;
    for (const card of cards) {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    }
    for (const item of buttons) {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    }
    if (status) {
      const count = cards.filter((card) => !card.hidden).length;
      status.textContent = format(status.dataset.statusTemplate ?? "", { count });
    }
  });
}
