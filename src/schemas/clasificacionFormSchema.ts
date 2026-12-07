import { z } from 'zod';

export const clasificacionFormSchema = z.object({
  xl: z.number({ error: (iss) => (iss.input === undefined ? 'El precio XL es requerido' : undefined) }).min(0, 'Debe ser mayor o igual a 0'),
  l: z.number({ error: (iss) => (iss.input === undefined ? 'El precio L es requerido' : undefined) }).min(0, 'Debe ser mayor o igual a 0'),
  m: z.number({ error: (iss) => (iss.input === undefined ? 'El precio M es requerido' : undefined) }).min(0, 'Debe ser mayor o igual a 0'),
  s: z.number({ error: (iss) => (iss.input === undefined ? 'El precio S es requerido' : undefined) }).min(0, 'Debe ser mayor o igual a 0'),
  retornos: z.number({ error: (iss) => (iss.input === undefined ? 'El precio de retornos es requerido' : undefined) }).min(0, 'Debe ser mayor o igual a 0'),
}); 