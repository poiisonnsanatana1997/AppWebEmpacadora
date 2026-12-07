import { z } from 'zod';

export const retornoFormSchema = z.object({
  numero: z.string().optional(), // Ahora es opcional porque se autogenera
  peso: z.number({ error: (iss) => (iss.input === undefined ? 'El peso es requerido' : undefined) }).min(0.01, 'El peso debe ser mayor a 0'),
  observaciones: z.string().optional(),
  idClasificacion: z.number({ error: (iss) => (iss.input === undefined ? 'La clasificación es requerida' : undefined) }).min(1, 'La clasificación es requerida'),
});

export type RetornoFormData = z.infer<typeof retornoFormSchema>; 