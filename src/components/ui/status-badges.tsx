import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ESTADO_ORDEN } from '@/types/OrdenesEntrada/ordenesEntrada.types';

// ─── Tipo de Tarima (XL / L / M / S) ─────────────────────────────────────────
const TIPO_TARIMA_MAP: Record<string, string> = {
  XL: 'bg-purple-100 text-purple-800',
  L:  'bg-blue-100   text-blue-800',
  M:  'bg-green-100  text-green-800',
  S:  'bg-orange-100 text-orange-800',
};

export function TipoBadge({ tipo, className }: { tipo: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
        TIPO_TARIMA_MAP[tipo] ?? 'bg-muted text-muted-foreground',
        className,
      )}
    >
      {tipo}
    </span>
  );
}

// ─── Estatus de Tarima (COMPLETA / PARCIAL) ───────────────────────────────────
const ESTATUS_TARIMA_MAP: Record<string, string> = {
  COMPLETA: 'bg-green-100  text-green-800',
  PARCIAL:  'bg-yellow-100 text-yellow-800',
};

const ESTATUS_TARIMA_LABEL: Record<string, string> = {
  COMPLETA: 'Completa',
  PARCIAL:  'Parcial',
};

export function EstatusTarimaBadge({ estatus, className }: { estatus: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
        ESTATUS_TARIMA_MAP[estatus] ?? 'bg-muted text-muted-foreground',
        className,
      )}
    >
      {ESTATUS_TARIMA_LABEL[estatus] ?? estatus}
    </span>
  );
}

// ─── Estado de Orden de Entrada ───────────────────────────────────────────────
const ESTADO_ORDEN_MAP: Record<string, string> = {
  [ESTADO_ORDEN.PENDIENTE]:    'bg-yellow-100 text-yellow-800',
  [ESTADO_ORDEN.PROCESANDO]:   'bg-blue-100   text-blue-800',
  [ESTADO_ORDEN.RECIBIDA]:     'bg-green-100  text-green-800',
  [ESTADO_ORDEN.CLASIFICANDO]: 'bg-purple-100 text-purple-800',
  [ESTADO_ORDEN.CLASIFICADO]:  'bg-indigo-100 text-indigo-800',
  [ESTADO_ORDEN.CANCELADA]:    'bg-red-100    text-red-800',
};

export function EstadoOrdenBadge({
  estado,
  className,
  onClick,
}: {
  estado: string;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Badge
      variant="secondary"
      onClick={onClick}
      className={cn(
        'font-semibold',
        ESTADO_ORDEN_MAP[estado] ?? 'bg-muted text-muted-foreground',
        className,
      )}
    >
      {estado}
    </Badge>
  );
}

// ─── Activo / Inactivo ────────────────────────────────────────────────────────
export function ActivoBadge({
  activo,
  labelActivo = 'Activo',
  labelInactivo = 'Inactivo',
  className,
  onClick,
  title,
}: {
  activo: boolean;
  labelActivo?: string;
  labelInactivo?: string;
  className?: string;
  onClick?: () => void;
  title?: string;
}) {
  return (
    <Badge
      variant="secondary"
      onClick={onClick}
      title={title}
      className={cn(
        'font-semibold transition-all duration-200',
        onClick && 'cursor-pointer hover:scale-105',
        activo
          ? 'bg-green-100 text-green-800 hover:bg-green-200'
          : 'bg-red-100   text-red-800   hover:bg-red-200',
        className,
      )}
    >
      {activo ? labelActivo : labelInactivo}
    </Badge>
  );
}

// ─── Estado de Pedido Cliente ─────────────────────────────────────────────────
const ESTADO_PEDIDO_MAP: Record<string, string> = {
  'Pendiente':  'bg-yellow-100  text-yellow-800',
  'En Proceso': 'bg-blue-100    text-blue-800',
  'Surtiendo':  'bg-blue-100    text-blue-800',
  'Surtido':    'bg-green-100   text-green-800',
  'Completado': 'bg-green-100   text-green-800',
  'Completada': 'bg-green-100   text-green-800',
  'Embarcado':  'bg-purple-100  text-purple-800',
  'Entregado':  'bg-emerald-100 text-emerald-800',
  'Cancelado':  'bg-red-100     text-red-800',
  'Asignada':   'bg-purple-100  text-purple-800',
};

export function EstadoPedidoBadge({
  estado,
  className,
}: {
  estado: string;
  className?: string;
}) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        'font-semibold text-xs',
        ESTADO_PEDIDO_MAP[estado] ?? 'bg-muted text-muted-foreground',
        className,
      )}
    >
      {estado}
    </Badge>
  );
}

// ─── Estado de Tarima en Pedido (En Uso / Asignada / Completada) ──────────────
const ESTADO_TARIMA_PEDIDO_MAP: Record<string, string> = {
  'En Uso':     'bg-blue-50   text-blue-700   border border-blue-200',
  'Asignada':   'bg-orange-50 text-orange-700 border border-orange-200',
  'Completada': 'bg-purple-50 text-purple-700 border border-purple-200',
};

export function EstadoTarimaPedidoBadge({ estado, className }: { estado: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
        ESTADO_TARIMA_PEDIDO_MAP[estado] ?? 'bg-muted text-muted-foreground',
        className,
      )}
    >
      {estado}
    </span>
  );
}
