// Saved demo examples (Plan B). Each holds the text that the label reader extracted from a real demo photo,
// saved once by `npm run build:demo`. Opening one runs the SAME matching engine on that saved text, so it
// works with no network. Nothing here is invented: the file is generated, never hand-written.
import { z } from 'zod';
import demoJson from '../../../data/demo-results.json';

export const DemoExampleSchema = z.object({
  id: z.string().min(1),
  photo: z.string().min(1),
  /** Text extracted from the photo at generation time, exactly as returned by the reader. */
  text: z.string().min(1),
  /** Second read of the same photo (saved only when the first read found nothing: Nothing found needs two agreeing reads). */
  verify_text: z.string().nullable().optional(),
  /** Outcome of the double-read rule at generation time; tests check it still gives the same one. */
  engine_outcome: z.enum(['alert', 'uncertain', 'nothing_found']),
});

export const DemoFileSchema = z.object({
  status: z.string().optional(),
  generated_on: z.string().nullable(),
  model: z.string().nullable(),
  rules_version: z.number().nullable(),
  examples: z.array(DemoExampleSchema),
});

export type DemoExample = z.infer<typeof DemoExampleSchema>;

export const bundledDemo: DemoExample[] = DemoFileSchema.parse(demoJson).examples;
