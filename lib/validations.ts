import { z } from "zod";
import { normalizeIndianMobile } from "@/lib/indian-mobile";

const phoneSchema = z
  .string()
  .trim()
  .transform((value) => normalizeIndianMobile(value))
  .refine((value) => /^[6-9]\d{9}$/.test(value), "Enter a valid 10-digit Indian mobile number");

export const propertyEnquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: phoneSchema,
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  budget: z.string().trim().max(80).optional().or(z.literal("")),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
  propertyId: z.string().uuid(),
  website: z.string().max(0).optional().or(z.literal("")),
});

export const generalEnquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: phoneSchema,
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  subject: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Please add a short message").max(1500),
  market: z.enum(["yeida", "dholera", ""]).optional(),
  website: z.string().max(0).optional().or(z.literal("")),
});

export const sellerEnquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: phoneSchema,
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  propertyType: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  area: z.string().trim().max(80).optional().or(z.literal("")),
  expectedPrice: z.string().trim().max(80).optional().or(z.literal("")),
  description: z.string().trim().max(1500).optional().or(z.literal("")),
  website: z.string().max(0).optional().or(z.literal("")),
});

export const visitorLeadSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().email("Enter a valid email").max(120),
  phone: phoneSchema,
  sourcePath: z.string().trim().min(1).max(240),
  sourceLabel: z.string().trim().min(2).max(160),
  propertySlug: z.string().trim().max(160).optional().or(z.literal("")),
  propertyTitle: z.string().trim().max(160).optional().or(z.literal("")),
  website: z.string().max(0).optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(8, "Enter your current password"),
    newPassword: z.string().min(8, "New password must be at least 8 characters").max(72),
    confirmPassword: z.string().min(8, "Confirm the new password"),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "New password and confirmation do not match",
    path: ["confirmPassword"],
  })
  .refine((value) => value.newPassword !== value.currentPassword, {
    message: "Choose a new password that is different from the current one",
    path: ["newPassword"],
  });
