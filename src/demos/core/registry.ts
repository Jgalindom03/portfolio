import type { DemoFactory } from "./types";

const loaders = import.meta.glob<{ default: DemoFactory }>("../*/index.ts");

const idFromPath = (path: string) => path.split("/").at(-2) ?? "";

export function demoIds(): string[] {
  return Object.keys(loaders).map(idFromPath);
}

export async function loadDemo(id: string): Promise<DemoFactory | undefined> {
  const entry = Object.entries(loaders).find(([path]) => idFromPath(path) === id);
  return entry ? (await entry[1]()).default : undefined;
}
