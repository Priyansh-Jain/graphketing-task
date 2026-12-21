import { z } from 'zod';
import { emailField, nameField, newPasswordField } from '@/lib/validation';

const passwordsMatch = {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
};

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    name: nameField,
    email: emailField,
    password: newPasswordField,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((values) => values.password === values.confirmPassword, passwordsMatch);

export const profileSchema = z.object({
  name: nameField,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: newPasswordField,
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, passwordsMatch);
