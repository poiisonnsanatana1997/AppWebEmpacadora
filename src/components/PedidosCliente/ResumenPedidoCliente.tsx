import React, { useMemo } from 'react';
import { EstadoPedidoBadge, TipoBadge } from '@/components/ui/status-badges';
import {
  User,
  Package,
  FileText,
  CheckCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { type InformacionBasicaInput, type OrdenData } from '@/schemas/pedidoClienteWizardSchema';
import { ClienteDTO } from '@/types/Cliente/cliente.types';
import { ProductoDto } from '@/types/Productos/productos.types';
import { motion } from 'motion/react';

interface ResumenPedidoClienteProps {
  informacion: InformacionBasicaInput;
  ordenes: OrdenData[];
  clientes: ClienteDTO[];
  productos: ProductoDto[];
}

export const ResumenPedidoCliente: React.FC<ResumenPedidoClienteProps> = ({
  informacion,
  ordenes,
  clientes,
  productos,
}) => {
  const productosMap = useMemo(
    () => new Map(productos.map(p => [p.id, p])),
    [productos]
  );

  const clientesMap = useMemo(
    () => new Map(clientes.map(c => [c.id, c])),
    [clientes]
  );

  const cliente = clientesMap.get(informacion.idCliente);
  const sucursal = cliente?.sucursales?.find(s => s.id === informacion.idSucursal);

  const getProductoNombre = (idProducto: number) =>
    productosMap.get(idProducto)?.nombre ?? 'Producto no encontrado';

  const totales = useMemo(() =>
    ordenes.reduce(
      (acc, orden) => ({
        cantidad: acc.cantidad + (orden.cantidad || 0),
        peso: acc.peso + (orden.peso || 0),
      }),
      { cantidad: 0, peso: 0 }
    ),
    [ordenes]
  );

  return (
    <motion.div
      className="space-y-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Información del Cliente y Sucursal */}
      <div className="bg-white border border-border rounded-lg p-3 sm:p-4">
        <div className="flex items-center gap-2 mb-3">
          <User className="h-4 w-4 text-muted-foreground flex-shrink-0" strokeWidth={2} />
          <h3 className="text-sm font-semibold text-foreground truncate">Información del Cliente</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div>
            <h4 className="font-medium text-xs text-muted-foreground mb-1">Cliente</h4>
            <p className="text-sm sm:text-base font-semibold text-foreground break-words">
              {cliente?.razonSocial || 'Cliente no encontrado'}
            </p>
            {cliente?.nombre && (
              <p className="text-xs sm:text-sm text-muted-foreground break-words">{cliente.nombre}</p>
            )}
          </div>
          <div>
            <h4 className="font-medium text-xs text-muted-foreground mb-1">Sucursal</h4>
            <p className="text-sm sm:text-base font-semibold text-foreground break-words">
              {sucursal?.nombre || 'Sucursal no encontrada'}
            </p>
            {sucursal?.direccion && (
              <p className="text-xs sm:text-sm text-muted-foreground break-words">{sucursal.direccion}</p>
            )}
          </div>
        </div>
      </div>

      {/* Detalles del Pedido */}
      <div className="bg-white border border-border rounded-lg p-3 sm:p-4">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" strokeWidth={2} />
          <h3 className="text-sm font-semibold text-foreground">Detalles del Pedido</h3>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <h4 className="font-medium text-xs text-muted-foreground mb-1">Estatus</h4>
              <EstadoPedidoBadge estado={informacion.estatus} />
            </div>

            {informacion.fechaEmbarque && (
              <div>
                <h4 className="font-medium text-xs text-muted-foreground mb-1">Fecha de Embarque</h4>
                <p className="text-sm sm:text-base text-foreground break-words">
                  {format(new Date(informacion.fechaEmbarque), "d 'de' MMMM 'de' yyyy")}
                </p>
              </div>
            )}
          </div>

          {informacion.observaciones && (
            <div>
              <h4 className="font-medium text-xs text-muted-foreground mb-1">Observaciones</h4>
              <p className="text-sm sm:text-base text-foreground break-words leading-relaxed">
                {informacion.observaciones}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Resumen de Órdenes */}
      <div className="bg-white border border-border rounded-lg p-3 sm:p-4">
        <div className="flex items-center gap-2 mb-3">
          <Package className="h-4 w-4 text-muted-foreground flex-shrink-0" strokeWidth={2} />
          <h3 className="text-sm font-semibold text-foreground">Resumen de Órdenes</h3>
        </div>
        <div className="space-y-4">
          {/* Totales */}
          <div className="grid grid-cols-3 sm:gap-3 gap-2 p-2 sm:p-3 bg-muted rounded-lg">
            <div className="text-center">
              <h4 className="font-medium text-[10px] sm:text-xs text-muted-foreground mb-0.5 sm:mb-1 leading-tight">
                Total<br className="sm:hidden" /> Órdenes
              </h4>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-foreground" aria-live="polite">
                {ordenes.length}
              </p>
            </div>
            <div className="text-center">
              <h4 className="font-medium text-[10px] sm:text-xs text-muted-foreground mb-0.5 sm:mb-1 leading-tight">
                Total<br className="sm:hidden" /> Cajas
              </h4>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-foreground" aria-live="polite">
                {totales.cantidad}
              </p>
            </div>
            <div className="text-center">
              <h4 className="font-medium text-[10px] sm:text-xs text-muted-foreground mb-0.5 sm:mb-1 leading-tight">
                Total<br className="sm:hidden" /> Peso
              </h4>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-foreground" aria-live="polite">
                {totales.peso.toFixed(2)}<span className="text-xs sm:text-sm font-normal ml-0.5">kg</span>
              </p>
            </div>
          </div>

          {/* Lista de órdenes */}
          <div className="space-y-2">
            <h4 className="font-medium text-xs sm:text-sm text-foreground">
              Órdenes Agregadas ({ordenes.length}):
            </h4>
            {ordenes.length === 0 ? (
              <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800">
                <Package className="h-4 w-4 flex-shrink-0" />
                <p className="text-xs sm:text-sm">
                  Sin órdenes — se pueden agregar después desde el detalle del pedido.
                </p>
              </div>
            ) : (
              ordenes.map((orden, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-2 p-2.5 sm:p-3 border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-2 sm:gap-3">
                    <TipoBadge tipo={orden.tipo} />
                    <span className="font-medium text-xs sm:text-sm text-foreground break-words flex-1">
                      {getProductoNombre(orden.idProducto)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 sm:gap-4 text-[10px] sm:text-xs text-muted-foreground ml-1">
                    {orden.cantidad && (
                      <span className="flex items-center gap-1">
                        <span className="font-medium">Cajas:</span>
                        <span>{orden.cantidad}</span>
                      </span>
                    )}
                    {orden.peso && (
                      <span className="flex items-center gap-1">
                        <span className="font-medium">Peso:</span>
                        <span>{orden.peso} kg</span>
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Confirmación */}
      <div className="bg-white border border-border border-l-4 border-l-green-500 rounded-lg p-3 sm:p-4">
        <div className="flex items-start sm:items-center gap-2 sm:gap-3">
          <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 flex-shrink-0 mt-0.5 sm:mt-0" strokeWidth={2} />
          <div className="flex-1">
            <h4 className="font-semibold text-xs sm:text-sm text-foreground">Pedido Listo para Crear</h4>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 leading-relaxed">
              Revisa la información anterior y confirma para crear el pedido del cliente.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}; 