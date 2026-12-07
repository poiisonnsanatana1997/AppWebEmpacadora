import { z } from 'zod';

// Esquema para crear/actualizar pedido cliente
export const pedidoClienteFormSchema = z.object({
  observaciones: z.string()
    .min(1, 'Las observaciones son requeridas')
    .max(500, 'Las observaciones no pueden exceder 500 caracteres'),
  
  estatus: z.enum(['Pendiente', 'En Proceso', 'Completado', 'Cancelado'], {
    error: (iss) => (iss.input === undefined ? 'Debe seleccionar un estatus' : undefined),
  }),
  
  fechaEmbarque: z.date().optional(),
  
  idSucursal: z.number({
    error: (iss) => (iss.input === undefined ? 'Debe seleccionar una sucursal' : undefined),
  }).min(1, 'Debe seleccionar una sucursal'),
  
  idCliente: z.number({
    error: (iss) => (iss.input === undefined ? 'Debe seleccionar un cliente' : undefined),
  }).min(1, 'Debe seleccionar un cliente'),
  
  activo: z.boolean().default(true),
});

// Esquema para filtros
export const pedidoClienteFiltersSchema = z.object({
  search: z.string().optional(),
  estatus: z.enum(['Pendiente', 'En Proceso', 'Completado', 'Cancelado']).optional(),
  idCliente: z.number().optional(),
  idSucursal: z.number().optional(),
  fechaDesde: z.date().optional(),
  fechaHasta: z.date().optional(),
  activo: z.boolean().optional(),
});

// Tipos inferidos de los esquemas
export type PedidoClienteFormData = z.infer<typeof pedidoClienteFormSchema>;
export type PedidoClienteFormInput = z.input<typeof pedidoClienteFormSchema>;
export type PedidoClienteFiltersData = z.infer<typeof pedidoClienteFiltersSchema>; 