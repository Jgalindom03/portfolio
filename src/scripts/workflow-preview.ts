import { format } from "../i18n/format";

interface WorkflowStep {
  stage: string;
  copy: string;
}

function setText(root: ParentNode, selector: string, text: string): void {
  const element = root.querySelector(selector);
  if (element) element.textContent = text;
}

export function initWorkflowPreviews(): void {
  document.addEventListener("click", (event) => {
    const button = (event.target as Element).closest("[data-workflow-next]");
    const preview = button?.closest<HTMLElement>("[data-workflow-preview]");
    if (!preview) return;
    const steps: WorkflowStep[] = JSON.parse(preview.dataset.steps ?? "[]");
    if (steps.length === 0) return;

    const index = (Number(preview.dataset.step) + 1) % steps.length;
    const { stage, copy } = steps[index];
    const params = { n: index + 1, total: steps.length, stage, copy };
    preview.dataset.step = String(index);

    setText(preview, "[data-workflow-stage]", stage);
    setText(preview, "[data-workflow-copy]", copy);
    setText(
      preview,
      ".workflow-step-label",
      format(preview.dataset.progressTemplate ?? "", params),
    );
    setText(
      preview,
      "[data-workflow-status]",
      format(preview.dataset.statusTemplate ?? "", params),
    );
    preview.querySelectorAll(".workflow-rail li").forEach((item, position) => {
      if (position === index) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });
  });
}
