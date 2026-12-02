import type { ui } from "./ui";

export type DemoBasis = "source" | "cv";

export type DemoValues = Record<string, string>;

export interface DemoState {
  tab: string;
  message: string;
}

export type DemoUI = typeof ui;

export interface DemoModule<S extends DemoState = DemoState> {
  basis: DemoBasis;
  title(): string;
  init(): S;
  tabs(state: S): [id: string, label: string][];
  render(state: S, ui: DemoUI): string;
  action(
    state: S,
    action: string,
    values: DemoValues,
    ui: DemoUI,
    form?: HTMLFormElement,
  ): void | Promise<void>;
  reset?(): void;
}

export type DemoFactory<S extends DemoState = DemoState> = () => DemoModule<S>;
