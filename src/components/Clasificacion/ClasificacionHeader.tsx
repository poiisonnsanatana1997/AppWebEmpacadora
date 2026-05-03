import { ClipboardList, ArrowLeft } from 'lucide-react';
import { Button } from '../ui/button';
import React from 'react';
import { Badge } from '../ui/badge';
import { EstadoOrdenBadge } from '@/components/ui/status-badges';

interface ClasificacionHeaderProps {
  orden: {
    codigo: string;
    estatus: string;
    proveedor?: { razonSocial?: string };
    producto?: {
      nombre?: string;
      codigo?: string;
      variedad?: string;
    };
  };
}

export const ClasificacionHeader: React.FC<ClasificacionHeaderProps> = ({ orden }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 mb-4">
    {/* Botón regresar - solo visible en desktop */}
    <Button
      onClick={() => window.history.back()}
      variant="outline"
      size="sm"
      className="hidden sm:flex items-center gap-2"
    >
      <ArrowLeft className="h-4 w-4" />
      Regresar
    </Button>
    
    {/* Info principal compacta */}
    <div className="flex flex-col sm:items-end gap-1">
      {/* Línea principal con orden y estatus */}
      <div className="flex flex-wrap items-center gap-2">
        <ClipboardList className="h-4 w-4 text-foreground flex-shrink-0" />
        <span className="text-sm sm:text-base font-bold">Orden #{orden.codigo}</span>
        <EstadoOrdenBadge estado={orden.estatus} />
      </div>
      
      {/* Información del producto y proveedor en línea */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {orden.producto && (
          <>
            <Badge variant="outline" className="text-xs py-0">
              Producto: {orden.producto.nombre}
            </Badge>
            {orden.producto.variedad && (
              <Badge variant="secondary" className="text-xs py-0">
                Var: {orden.producto.variedad}
              </Badge>
            )}
          </>
        )}
        <span className="text-muted-foreground">
          Proveedor: {orden.proveedor?.razonSocial || 'Sin proveedor'}
        </span>
      </div>
    </div>
  </div>
); 