import * as z from "zod";

export const loginReqBodySchema = z.object({
  email: z.string().trim().pipe(z.email()),
  password: z.string().min(1),
});

export type loginReqBody = z.infer<typeof loginReqBodySchema>;

export const jwtDecodedSchema = z.object({
  sub: z.string(),
  iat: z.number(),
  exp: z.number(),
});

export type jwtDecodedType = z.infer<typeof jwtDecodedSchema>;
