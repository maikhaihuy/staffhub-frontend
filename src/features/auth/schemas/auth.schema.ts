import { z } from 'zod';

/**
 * Login Schema
 */
export const loginSchema = z.object({
  username: z.string().min(1, 'Nhập tên đăng nhập'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
});

/**
 * Register Schema
 */
export const registerSchema = z.object({
  username: z.string().min(1, 'Nhập tên đăng nhập'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Mật khẩu nhập lại không khớp",
  path: ['confirmPassword'],
});

/**
 * Change Password Schema
 */
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Nhập mật khẩu hiện tại'),
  newPassword: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Mật khẩu nhập lại không khớp",
  path: ['confirmPassword'],
});

/**
 * Forgot Password Schema
 */
export const forgotPasswordSchema = z.object({
  username: z.string().min(1, 'Nhập tên đăng nhập'),
});

/**
 * Reset Password Schema
 */
export const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Mật khẩu nhập lại không khớp",
  path: ['confirmPassword'],
});
