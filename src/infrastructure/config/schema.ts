import { z } from "zod";

export const configSchema = z
  .object({
    apiKey: z.string().optional(),
    pretty: z.boolean().optional(),
    debug: z.boolean().optional(),
  })
  .strict();

export type Config = z.infer<typeof configSchema>;
