import * as z from "zod";

export const updateRaceReqBody = z.object({
  name: z.optional(z.string().min(1)),
  startsAt: z.optional(z.iso.datetime({ offset: true })),
  capacity: z.optional(z.int().min(1).max(50000)),
  entryFee: z.optional(z.number().min(0).max(1000000)),
});

export type UpdateRaceBodyType = z.infer<typeof updateRaceReqBody>;
