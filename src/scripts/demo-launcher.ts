const loadShell = () => import("../demos/core/shell");

export function initDemoLauncher(): void {
  document.addEventListener("click", (event) => {
    const trigger = (event.target as Element).closest<HTMLElement>("[data-open-poc]");
    if (!trigger) return;
    event.preventDefault();
    void loadShell().then(({ openDemo }) =>
      openDemo(trigger.dataset.openPoc ?? "", trigger, trigger.dataset.title ?? ""),
    );
  });

  const prefetch = (event: Event) => {
    if ((event.target as Element).closest?.("[data-open-poc]")) void loadShell();
  };
  document.addEventListener("pointerover", prefetch, { passive: true });
  document.addEventListener("focusin", prefetch);
}
