import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

const order = z.number().int().positive();

const localized = <T extends z.ZodType>(schema: T) => ({ en: schema, es: schema });

const projectCopy = z.object({
  title: z.string(),
  summary: z.string(),
  problem: z.string(),
  approach: z.string(),
  result: z.string(),
  technologies: z.array(z.string()).min(1),
  demoNote: z.string(),
  preview: z.tuple([z.string(), z.string(), z.string()]).optional(),
  walkthrough: z
    .array(z.object({ stage: z.string(), copy: z.string() }))
    .min(1)
    .optional(),
  scenarios: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        turns: z
          .array(z.object({ role: z.enum(["assistant", "caller"]), text: z.string() }))
          .min(1),
      }),
    )
    .min(1)
    .optional(),
  conversation: z.object({ user: z.string(), bot: z.string(), handoff: z.string() }).optional(),
});

const projects = defineCollection({
  loader: glob({ pattern: "*.yaml", base: "./src/content/projects" }),
  schema: z
    .object({
      order,
      category: z.enum(["professional", "independent"]),
      artwork: z.enum([
        "router",
        "voice",
        "chat",
        "ticket",
        "interview",
        "knowledge",
        "signal",
        "generic",
      ]),
      showcase: z.enum(["agent-map", "voice-transcript", "message-preview"]).optional(),
      ...localized(projectCopy),
    })
    .superRefine((project, ctx) => {
      for (const lang of ["en", "es"] as const) {
        const copy = project[lang];
        const requireField = (present: boolean, field: string, reason: string) => {
          if (!present) {
            ctx.addIssue({
              code: "custom",
              path: [lang, field],
              message: `${field} is required when ${reason}`,
            });
          }
        };
        if (project.artwork === "generic") {
          requireField(Boolean(copy.preview), "preview", 'artwork is "generic"');
        }
        if (project.showcase === "voice-transcript") {
          requireField(Boolean(copy.scenarios), "scenarios", 'showcase is "voice-transcript"');
        }
        if (project.showcase === "message-preview") {
          requireField(Boolean(copy.conversation), "conversation", 'showcase is "message-preview"');
        }
      }
    }),
});

const experience = defineCollection({
  loader: file("src/content/experience.yaml"),
  schema: z.object({
    order,
    company: z.string(),
    ...localized(z.object({ period: z.string(), role: z.string(), body: z.string() })),
  }),
});

const badges = defineCollection({
  loader: file("src/content/badges.yaml"),
  schema: z.object({
    order,
    name: z.string(),
    issuer: z.string(),
    image: z.url(),
    url: z.url(),
    ...localized(z.object({ date: z.string() })),
  }),
});

const courses = defineCollection({
  loader: file("src/content/courses.yaml"),
  schema: z.object({
    order,
    name: z.string(),
    issuer: z.string(),
    icon: z.enum(["azure", "langchain", "deeplearning", "sololearn", "aws"]),
    ...localized(z.object({ date: z.string() })),
  }),
});

const toolkit = defineCollection({
  loader: file("src/content/toolkit.yaml"),
  schema: z.object({
    order,
    ...localized(z.object({ title: z.string(), items: z.array(z.string()).min(1) })),
  }),
});

export const collections = { projects, experience, badges, courses, toolkit };
