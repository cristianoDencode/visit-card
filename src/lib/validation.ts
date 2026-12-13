import { z } from "zod";
import { CONTACT_TYPE_IDS } from "./types";
import { SLUG_REGEX } from "./slug";
import { checkContactValue } from "./contact-types";
import { hasControlChars } from "./payment";
import { SHARE_DURATION_IDS } from "./share-link";

const email = z.string().trim().toLowerCase().email("E-mail inválido").max(254);
const password = z.string().min(8, "A senha precisa de pelo menos 8 caracteres").max(72, "Senha muito longa");
const displayName = z
  .string()
  .trim()
  .min(1, "Informe o nome")
  .max(80, "Nome: máximo de 80 caracteres")
  .refine((text) => !hasControlChars(text), "Caracteres inválidos");

export const registerSchema = z.object({ email, password, displayName });

export const loginSchema = z.object({ email, password: z.string().min(1, "Informe a senha") });

export const profileSchema = z.object({
  displayName,
  headline: z
    .string()
    .trim()
    .max(120, "Título: máximo de 120 caracteres")
    .refine((text) => !hasControlChars(text), "Caracteres inválidos")
    .default(""),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(SLUG_REGEX, "Link inválido: use 3 a 40 letras minúsculas, números ou hífen"),
});

const noControlChars = (text: string) => !hasControlChars(text);

export const contactSchema = z
  .object({
    type: z.enum(CONTACT_TYPE_IDS),
    label: z.string().trim().max(40).refine(noControlChars, "Caracteres inválidos").default(""),
    value: z
      .string()
      .trim()
      .min(1, "Informe o valor")
      .max(300)
      .refine(noControlChars, "Caracteres inválidos"),
  })
  .transform((data, ctx) => {
    const checked = checkContactValue(data.type, data.value);
    if (!checked.ok) {
      ctx.issues.push({ code: "custom", message: checked.message, input: data.value, path: ["value"] });
      return z.NEVER;
    }
    return { ...data, value: checked.value };
  });

export const reorderSchema = z.object({ ids: z.array(z.string().min(1)).min(1).max(100) });

export const shareLinkSchema = z.object({
  duration: z.enum(SHARE_DURATION_IDS),
  label: z
    .string()
    .trim()
    .max(40, "Apelido: máximo de 40 caracteres")
    .refine(noControlChars, "Caracteres inválidos")
    .default(""),
});

export const visibilitySchema = z.object({ visibility: z.enum(["public", "private"]) });

export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type ShareLinkInput = z.infer<typeof shareLinkSchema>;
