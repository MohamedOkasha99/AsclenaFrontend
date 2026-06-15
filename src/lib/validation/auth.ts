/**
 * Zod schemas for the auth surface. Use these in components AND on the
 * server (when the backend lands) so the contract stays in one place.
 */
import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .max(255, "Email is too long.")
  .email("Enter a valid email address.");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password is too long.")
  .regex(/[A-Z]/, "Must include an uppercase letter.")
  .regex(/[a-z]/, "Must include a lowercase letter.")
  .regex(/[0-9]/, "Must include a number.")
  .regex(/[^A-Za-z0-9]/, "Must include a special character.");

export const phoneSchema = z
  .string()
  .trim()
  .min(7, "Phone number is too short.")
  .max(20, "Phone number is too long.")
  .regex(/^\+?[0-9\s\-()]{7,20}$/, "Enter a valid phone number.");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required.").max(128),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, "First name is required.").max(80),
    lastName: z.string().trim().min(1, "Last name is required.").max(80),
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    age: z.coerce
      .number({ invalid_type_error: "Age is required." })
      .int("Age must be a whole number.")
      .min(18, "Must be at least 18.")
      .max(120, "Enter a valid age."),
    gender: z.enum(["male", "female", "other"], {
      errorMap: () => ({ message: "Please select a gender." }),
    }),
    role: z.enum(["doctor", "nurse", "admin", "lab", "radiology", "receptionist"], {
      errorMap: () => ({ message: "Please select a role." }),
    }),
    nationalId: z
      .string()
      .trim()
      .min(5, "National ID is required.")
      .max(32, "National ID is too long."),
    licenseNumber: z
      .string()
      .trim()
      .min(3, "License number is required.")
      .max(64, "License number is too long."),
    specialty: z
      .string()
      .trim()
      .min(2, "Specialty is required.")
      .max(80, "Specialty is too long."),
    agreed: z.literal(true, {
      errorMap: () => ({ message: "You must accept the Terms and Privacy Policy." }),
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });
export type RegisterInput = z.infer<typeof registerSchema>;