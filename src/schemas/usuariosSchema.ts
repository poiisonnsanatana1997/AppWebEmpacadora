import { z } from 'zod';

// Esquema para crear usuario
export const crearUsuarioSchema = z.object({
  name: z.string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede tener más de 100 caracteres'),
  username: z.string()
    .min(3, 'El nombre de usuario debe tener al menos 3 caracteres')
    .max(50, 'El nombre de usuario no puede tener más de 50 caracteres'),
  password: z.string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres'),
  confirmPassword: z.string()
    .min(1, 'Confirma tu contraseña'),
  email: z.string()
    .email('El email debe tener un formato válido')
    .max(100, 'El email no puede tener más de 100 caracteres'),
  phoneNumber: z.string()
    .min(1, 'El número de teléfono es requerido'),
  isActive: z.boolean().default(true),
  roleId: z.number()
    .min(1, 'Debe seleccionar un rol'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword'],
});

// Esquema para actualizar usuario
export const actualizarUsuarioSchema = z.object({
  name: z.string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre no puede tener más de 100 caracteres'),
  email: z.string()
    .email('El email debe tener un formato válido')
    .max(100, 'El email no puede tener más de 100 caracteres'),
  phoneNumber: z.string()
    .min(1, 'El número de teléfono es requerido'),
  isActive: z.boolean(),
});

// Tipo inferido para crear usuario
export type CrearUsuarioFormData = z.infer<typeof crearUsuarioSchema>;
export type CrearUsuarioFormInput = z.input<typeof crearUsuarioSchema>;

// Tipo inferido para actualizar usuario
export type ActualizarUsuarioFormData = z.infer<typeof actualizarUsuarioSchema>;
