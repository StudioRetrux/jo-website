import { z } from "zod";

// Site-relative path ("/uploads/x.webp", "/Resort Room 1.jpg") or an absolute http(s) URL.
// z.url() alone rejected every existing project image, all of which are /public paths.
export const imageUrlSchema = z
  .string()
  .min(1)
  .refine(
    (value) => (value.startsWith("/") && !value.startsWith("//")) || /^https?:\/\//.test(value),
    "Must be a /path or an http(s) URL.",
  );
