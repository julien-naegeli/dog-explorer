import { z } from "zod";

export const SourceSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.string().url(),
});

export const SourcesArraySchema = z.array(SourceSchema);

export const DataPointsSchema = z.object({
  size: z.boolean().optional(),
  exercise: z.boolean().optional(),
  shedding: z.boolean().optional(),
  grooming: z.boolean().optional(),
  trainability: z.boolean().optional(),
  coat_length: z.boolean().optional(),
  life_expectancy_years: z.boolean().optional(),
});

export const SourceBreedEntrySchema = z.object({
  slug: z.string(),
  name: z.string(),
  scraped: z.boolean(),
  dataPoints: DataPointsSchema,
});

export const SourceProgressSchema = z.object({
  id: z.string(),
  breeds: z.array(SourceBreedEntrySchema),
});

export const ProgressMapSchema = z.record(SourceProgressSchema);

export type Source = z.infer<typeof SourceSchema>;
export type SourceBreedEntry = z.infer<typeof SourceBreedEntrySchema>;
export type SourceProgress = z.infer<typeof SourceProgressSchema>;

