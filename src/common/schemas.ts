import * as z from "zod";

export const reqParamId = z.object({
  id: z.uuid(),
});
