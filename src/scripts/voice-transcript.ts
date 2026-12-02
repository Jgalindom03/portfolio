export function initVoiceTranscripts(): void {
  document.addEventListener("click", (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("[data-voice]");
    const demo = button?.closest<HTMLElement>("[data-voice-demo]");
    if (!button || !demo) return;
    const id = CSS.escape(button.dataset.voice ?? "");
    const script = demo.querySelector<HTMLTemplateElement>(`template[data-voice-scenario="${id}"]`);
    const transcript = demo.querySelector(".voice-transcript");
    if (!script || !transcript) return;

    transcript.replaceChildren(script.content.cloneNode(true));
    demo.querySelectorAll<HTMLButtonElement>("[data-voice]").forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
  });
}
