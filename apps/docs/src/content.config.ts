import { defineCollection, z } from "astro:content";

import { docsLoader } from "./loaders/docs-loader";

const componentSchema = z.object({
  title: z.string().optional(),
  group: z
    .enum(["foundation", "forms", "overlays", "navigation", "data", "feedback", "ai"])
    .optional(),
  description: z.string().optional(),
  keywords: z.array(z.string()).optional(),
  status: z.enum(["stable", "beta", "experimental", "draft"]).optional(),
  since: z.string().nullish(),
});

const components = defineCollection({
  loader: docsLoader({ base: "./src/content/components", skipDirs: ["ru"] }),
  schema: componentSchema,
});

const componentsRu = defineCollection({
  loader: docsLoader({ base: "./src/content/components/ru" }),
  schema: componentSchema,
});

export const collections = { components, componentsRu };
