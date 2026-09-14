// Importaciones
// ============================================
// React y enrutamiento
import React, { useCallback } from 'react';

// Importaciones relacionadas con la tabla
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  ColumnDef,
} from '@tanstack/react-table';

// Componentes de UI
import { Button } from '@/components/ui/button';
import { EstadoPedidoBadge } from '@/components/ui/status-badges';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Iconos
import { ChevronDown, ChevronUp, ChevronsUpDown, Eye, MoreHorizontal, Package, Calendar, User, Building, Package2, Ban, BarChart3, Truck, CheckSquare, Loader2, ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from 'lucide-react';

// Utilidades y tipos
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import clsx from 'clsx';
import type { PedidoClienteResponseDTO } from '@/types/PedidoCliente/pedidoCliente.types';
import { FilterInput } from '../OrdenesEntrada/FilterInput';
import { FilterSelect } from '../OrdenesEntrada/FilterSelect';
import { fuzzyFilter } from '@/utils/tableUtils';
import { usePersistedPagination, useClampPagination, useResetPageOnChange } from '@/hooks/usePersistedPagination';

// Interfaces
// ============================================
interface PedidosClienteTableProps {
  pedidos: PedidoClienteResponseDTO[];
  onView: (pedido: PedidoClienteResponseDTO) => void;
  onEstatusUpdate?: (id: number, newEstatus: string) => void;
  loading?: boolean;
}

// Componente Skeleton para la tabla
// ============================================
const TableSkeleton = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center justify-center py-8"
    >
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Cargando pedidos...</span>
      </div>
    </motion.div>
  );
};

const formatDate = (date: Date | string) => {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return format(dateObj, 'dd/MM/yyyy HH:mm');
  } catch {
    return 'Fecha inválida';
  }
};

const formatDateOnly = (date: Date | string) => {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return format(dateObj, 'dd/MM/yyyy');
  } catch {
    return 'Fecha inválida';
  }
};

// Componente Principal: PedidosClienteTable
// ============================================
/**
 * Componente principal de tabla para mostrar y gestionar pedidos de clientes
 * Características:
 * - Ordenamiento: Click en encabezados de columna para ordenar
 * - Filtrado: Búsqueda y filtrado por múltiples criterios
 * - Paginación: Navegación entre páginas de resultados
 * - Diseño responsivo: Se adapta a diferentes tamaños de pantalla
 * - Acciones: Ver, editar y eliminar pedidos
 * - Indicadores de estado: Badges visuales para el estatus del pedido
 * - Diálogos de confirmación: Para acciones destructivas
 */
export function PedidosClienteTable({ pedidos, onView, onEstatusUpdate, loading }: PedidosClienteTableProps) {
  // Estados de la tabla
  const [sorting, setSorting] = React.useState([]);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [columnVisibility, setColumnVisibility] = React.useState({});
  const [pagination, setPagination] = usePersistedPagination('pedidos-cliente');
  const [pedidoACancelar, setPedidoACancelar] = React.useState<number | null>(null);
  const [pedidoAEmbarcar, setPedidoAEmbarcar] = React.useState<number | null>(null);
  const [pedidoAEntregar, setPedidoAEntregar] = React.useState<number | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = React.useState(false);

  // Manejadores estabilizados con useCallback
  const handleCancelar = useCallback((id: number) => setPedidoACancelar(id), []);
  const handleCambiarAEmbarcado = useCallback((id: number) => setPedidoAEmbarcar(id), []);
  const handleCambiarAEntregado = useCallback((id: number) => setPedidoAEntregar(id), []);

  const handleConfirmarCancelacion = async () => {
    if (pedidoACancelar) {
      setIsUpdatingStatus(true);
      try {
        await onEstatusUpdate?.(pedidoACancelar, 'Cancelado');
        setPedidoACancelar(null);
      } catch (error) {
        console.error('Error al cancelar pedido:', error);
      } finally {
        setIsUpdatingStatus(false);
      }
    }
  };

  const handleConfirmarEmbarcado = async () => {
    if (pedidoAEmbarcar && onEstatusUpdate) {
      setIsUpdatingStatus(true);
      try {
        await onEstatusUpdate(pedidoAEmbarcar, 'Embarcado');
        setPedidoAEmbarcar(null);
      } catch (error) {
        console.error('Error al cambiar a embarcado:', error);
      } finally {
        setIsUpdatingStatus(false);
      }
    }
  };

  const handleConfirmarEntregado = async () => {
    if (pedidoAEntregar && onEstatusUpdate) {
      setIsUpdatingStatus(true);
      try {
        await onEstatusUpdate(pedidoAEntregar, 'Entregado');
        setPedidoAEntregar(null);
      } catch (error) {
        console.error('Error al cambiar a entregado:', error);
      } finally {
        setIsUpdatingStatus(false);
      }
    }
  };

  // Definición de columnas con ordenamiento, filtrado y renderizado personalizado
  const columns = React.useMemo<ColumnDef<PedidoClienteResponseDTO>[]>(() => [
    {
      accessorKey: 'id',
      header: ({ column }) => {
        const filterValue = column.getFilterValue() as string | undefined;
        return (
          <div className="flex flex-col">
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="font-semibold h-8 px-2 cursor-pointer justify-start transition-colors duration-200 hover:bg-muted"
            >
              ID
              {column.getIsSorted() === "asc" ? (
                <ChevronUp className="ml-1 h-3 w-3" />
              ) : column.getIsSorted() === "desc" ? (
                <ChevronDown className="ml-1 h-3 w-3" />
              ) : (
                <ChevronsUpDown className="ml-1 h-3 w-3" />
              )}
            </Button>
            <div className="mt-2">
              <FilterInput
                value={(filterValue as string) ?? ""}
                onChange={(value) => column.setFilterValue(value)}
                placeholder="Filtrar por ID..."
              />
            </div>
          </div>
        );
      },
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">#{row.original.id}</span>
        </div>
      ),
      filterFn: fuzzyFilter,
    },
    {
      accessorKey: 'cliente',
      header: ({ column }) => {
        const filterValue = column.getFilterValue() as string | undefined;
        return (
          <div className="flex flex-col">
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="font-semibold h-8 px-2 cursor-pointer justify-start transition-colors duration-200 hover:bg-muted"
            >
              Cliente
              {column.getIsSorted() === "asc" ? (
                <ChevronUp className="ml-1 h-3 w-3" />
              ) : column.getIsSorted() === "desc" ? (
                <ChevronDown className="ml-1 h-3 w-3" />
              ) : (
                <ChevronsUpDown className="ml-1 h-3 w-3" />
              )}
            </Button>
            <div className="mt-2">
              <FilterInput
                value={(filterValue as string) ?? ""}
                onChange={(value) => column.setFilterValue(value)}
                placeholder="Filtrar por cliente..."
              />
            </div>
          </div>
        );
      },
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span>{row.original.cliente ? row.original.cliente : (
            <span className="text-muted-foreground italic">Cliente no asignado</span>
          )}</span>
        </div>
      ),
      filterFn: fuzzyFilter,
    },
    {
      accessorKey: 'sucursal',
      header: ({ column }) => {
        const filterValue = column.getFilterValue() as string | undefined;
        return (
          <div className="flex flex-col">
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="font-semibold h-8 px-2 cursor-pointer justify-start transition-colors duration-200 hover:bg-muted"
            >
              Sucursal
              {column.getIsSorted() === "asc" ? (
                <ChevronUp className="ml-1 h-3 w-3" />
              ) : column.getIsSorted() === "desc" ? (
                <ChevronDown className="ml-1 h-3 w-3" />
              ) : (
                <ChevronsUpDown className="ml-1 h-3 w-3" />
              )}
            </Button>
            <div className="mt-2">
              <FilterInput
                value={(filterValue as string) ?? ""}
                onChange={(value) => column.setFilterValue(value)}
                placeholder="Filtrar por sucursal..."
              />
            </div>
          </div>
        );
      },
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span>{row.original.sucursal ? row.original.sucursal : (
            <span className="text-muted-foreground italic">Sucursal no asignada</span>
          )}</span>
        </div>
      ),
      filterFn: fuzzyFilter,
    },

    {
      accessorKey: 'estatus',
      header: ({ column }) => {
        const filterValue = column.getFilterValue() as string | undefined;
        return (
          <div className="flex flex-col">
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="font-semibold h-8 px-2 cursor-pointer justify-start transition-colors duration-200 hover:bg-muted"
            >
              Estatus
              {column.getIsSorted() === "asc" ? (
                <ChevronUp className="ml-1 h-3 w-3" />
              ) : column.getIsSorted() === "desc" ? (
                <ChevronDown className="ml-1 h-3 w-3" />
              ) : (
                <ChevronsUpDown className="ml-1 h-3 w-3" />
              )}
            </Button>
            <div className="mt-2">
                             <FilterSelect
                 value={(filterValue as string) ?? "all"}
                 onChange={(value) => column.setFilterValue(value)}
                 placeholder="Filtrar por estatus..."
                 options={[
                   { value: "all", label: "Todos" },
                   { value: "Pendiente", label: "Pendiente" },
                   { value: "Surtiendo", label: "Surtiendo" },
                   { value: "Surtido", label: "Surtido" },
                   { value: "Embarcado", label: "Embarcado" },
                   { value: "Entregado", label: "Entregado" },
                   { value: "Cancelado", label: "Cancelado" },
                 ]}
               />
            </div>
          </div>
        );
      },
      cell: ({ row }) => <EstadoPedidoBadge estado={row.original.estatus} />,
      filterFn: (row, id, value) => {
        if (value === "all") return true;
        return row.getValue(id) === value;
      },
    },
    {
      accessorKey: 'porcentajeSurtido',
      header: ({ column }) => {
        return (
          <div className="flex flex-col">
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="font-semibold h-8 px-2 cursor-pointer justify-start transition-colors duration-200 hover:bg-muted"
            >
              % Surtido
              {column.getIsSorted() === "asc" ? (
                <ChevronUp className="ml-1 h-3 w-3" />
              ) : column.getIsSorted() === "desc" ? (
                <ChevronDown className="ml-1 h-3 w-3" />
              ) : (
                <ChevronsUpDown className="ml-1 h-3 w-3" />
              )}
            </Button>
          </div>
        );
      },
      cell: ({ row }) => {
        const porcentaje = row.original.porcentajeSurtido;
        const porcentajeNumerico = porcentaje === null || porcentaje === undefined
          ? 0
          : typeof porcentaje === 'number' ? porcentaje : parseFloat(porcentaje);

        const getProgressInfo = (value: number) => {
          if (value >= 100) return { color: 'bg-green-500', label: 'Completado', textColor: 'text-green-700' };
          if (value >= 80) return { color: 'bg-green-500', label: 'Casi listo', textColor: 'text-green-700' };
          if (value >= 60) return { color: 'bg-yellow-500', label: 'En progreso', textColor: 'text-yellow-700' };
          if (value >= 40) return { color: 'bg-orange-500', label: 'Iniciado', textColor: 'text-orange-700' };
          return { color: 'bg-red-500', label: 'Pendiente', textColor: 'text-red-700' };
        };

        const info = getProgressInfo(porcentajeNumerico);

        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-2 w-full cursor-help">
                  <div className="flex-1 bg-muted rounded-full h-2.5 overflow-hidden">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-500 ${info.color}`}
                      style={{ width: `${Math.min(porcentajeNumerico, 100)}%` }}
                      role="progressbar"
                      aria-valuenow={porcentajeNumerico}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${porcentajeNumerico}% surtido`}
                    />
                  </div>
                  <span className={`text-sm font-semibold min-w-[3.5rem] text-right ${info.textColor}`}>
                    {porcentajeNumerico}%
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-xs">
                <div className="space-y-1">
                  <p className="font-semibold">{info.label}</p>
                  <p className="text-xs">
                    {porcentajeNumerico === 100
                      ? 'Pedido completamente surtido'
                      : `Falta ${100 - porcentajeNumerico}% por surtir`
                    }
                  </p>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        );
      },
    },
    {
      accessorKey: 'fechaRegistro',
      header: ({ column }) => {
        return (
          <div className="flex flex-col">
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="font-semibold h-8 px-2 cursor-pointer justify-start transition-colors duration-200 hover:bg-muted"
            >
              Fecha Registro
              {column.getIsSorted() === "asc" ? (
                <ChevronUp className="ml-1 h-3 w-3" />
              ) : column.getIsSorted() === "desc" ? (
                <ChevronDown className="ml-1 h-3 w-3" />
              ) : (
                <ChevronsUpDown className="ml-1 h-3 w-3" />
              )}
            </Button>
          </div>
        );
      },
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{formatDateOnly(row.original.fechaRegistro)}</span>
          <span className="text-xs text-muted-foreground">{format(new Date(row.original.fechaRegistro), 'HH:mm')}</span>
        </div>
      ),
    },
    {
      accessorKey: 'fechaEmbarque',
      header: ({ column }) => {
        return (
          <div className="flex flex-col">
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
              className="font-semibold h-8 px-2 cursor-pointer justify-start transition-colors duration-200 hover:bg-muted"
            >
              Fecha Embarque
              {column.getIsSorted() === "asc" ? (
                <ChevronUp className="ml-1 h-3 w-3" />
              ) : column.getIsSorted() === "desc" ? (
                <ChevronDown className="ml-1 h-3 w-3" />
              ) : (
                <ChevronsUpDown className="ml-1 h-3 w-3" />
              )}
            </Button>
          </div>
        );
      },
      cell: ({ row }) => {
        const fecha = row.original.fechaEmbarque;
        return fecha ? (
          <div className="flex flex-col">
            <span className="font-medium">{formatDateOnly(fecha)}</span>
            <span className="text-xs text-muted-foreground">{format(new Date(fecha), 'HH:mm')}</span>
          </div>
        ) : (
          <span className="text-muted-foreground italic text-sm">Sin asignar</span>
        );
      },
    },
    {
      id: 'acciones',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          {/* Botón principal: Ver detalles */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onView(row.original)}
            className="h-9 px-3 hover:bg-primary/10 flex items-center gap-2"
          >
            <Eye className="h-4 w-4 text-primary" />
            <span className="hidden lg:inline">Ver</span>
          </Button>

          {/* Menú con todas las demás acciones */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="h-9 w-9 p-0"
                aria-label="Más opciones"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => onView(row.original)}>
                <Eye className="mr-2 h-4 w-4" />
                Ver detalles y progreso
              </DropdownMenuItem>

              {/* Separador y acciones de cambio de estado */}
              {row.original.estatus === 'Surtido' && onEstatusUpdate && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => handleCambiarAEmbarcado(row.original.id)}
                    className="text-purple-600 focus:bg-purple-50 focus:text-purple-700"
                  >
                    <Truck className="mr-2 h-4 w-4" />
                    Marcar como Embarcado
                  </DropdownMenuItem>
                </>
              )}

              {row.original.estatus === 'Embarcado' && onEstatusUpdate && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => handleCambiarAEntregado(row.original.id)}
                    className="text-primary focus:bg-primary/10 focus:text-primary"
                  >
                    <CheckSquare className="mr-2 h-4 w-4" />
                    Marcar como Entregado
                  </DropdownMenuItem>
                </>
              )}

              {row.original.estatus !== 'Cancelado' && row.original.estatus !== 'Entregado' && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => handleCancelar(row.original.id)}
                    className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                  >
                    <Ban className="mr-2 h-4 w-4" />
                    Cancelar pedido
                  </DropdownMenuItem>
                </>
              )}

            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ], [onView, onEstatusUpdate, handleCancelar, handleCambiarAEmbarcado, handleCambiarAEntregado]);

  // Configuración de la tabla
  const table = useReactTable({
    data: pedidos,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      pagination,
    },
    filterFns: {
      fuzzy: fuzzyFilter,
    },
    autoResetPageIndex: false,
  });

  useClampPagination(pagination, setPagination, table.getPageCount(), Boolean(loading));
  useResetPageOnChange(setPagination, columnFilters);

  if (loading) {
    return <TableSkeleton />;
  }

  if (!pedidos.length) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-center py-8"
      >
        <div className="text-muted-foreground text-center">
          <div className="bg-muted rounded-full p-4 w-fit mx-auto mb-4">
            <Package2 className="h-12 w-12 text-muted-foreground" />
          </div>
          <p className="font-semibold text-lg">No hay pedidos registrados</p>
          <p className="text-sm">Comienza agregando un nuevo pedido</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto border border-border rounded-lg">
        <table className="w-full min-w-[800px]">
          <thead className="bg-muted">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="hover:bg-muted">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={clsx(
                      "p-3 font-semibold text-foreground border-b border-border",
                      header.column.id === 'porcentajeSurtido' ? 'min-w-[180px]' : 'min-w-[120px]'
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            <AnimatePresence mode="wait">
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <motion.tr
                    key={row.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                    className="border-b border-border last:border-b-0 hover:bg-muted transition-colors"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="p-3 max-w-[200px]">
                        <div className="truncate">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </div>
                      </td>
                    ))}
                  </motion.tr>
                ))
              ) : (
                <motion.tr
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <td colSpan={columns.length} className="h-48 text-center">
                    <div className="flex flex-col items-center justify-center space-y-4 py-8">
                      <div className="bg-muted rounded-full p-4">
                        <Package2 className="h-12 w-12 text-muted-foreground" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-lg font-semibold text-foreground">No se encontraron pedidos</h3>
                        <p className="text-sm text-muted-foreground max-w-md">
                          No hay pedidos que coincidan con los criterios de búsqueda actuales. 
                          Intenta ajustar los filtros o crear un nuevo pedido.
                        </p>
                      </div>
                    </div>
                  </td>
                </motion.tr>
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Controles de paginación */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2">
        <div className="flex-1 text-sm text-muted-foreground text-center sm:text-left">
          Mostrando {table.getRowModel().rows.length} de{" "}
          {table.getFilteredRowModel().rows.length} pedido(s).
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:space-x-6 lg:space-x-8">
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium hidden sm:block">Filas por página</p>
            <p className="text-sm font-medium sm:hidden">Por página</p>
            <select
              value={table.getState().pagination.pageSize}
              onChange={(e) => {
                table.setPageSize(Number(e.target.value));
              }}
              className="h-8 w-[70px] rounded-md border border-input bg-transparent px-2 py-1 text-sm"
            >
              {[10, 20, 30, 40, 50].map((pageSize) => (
                <option key={pageSize} value={pageSize}>
                  {pageSize}
                </option>
              ))}
            </select>
          </div>
          <div className="flex w-[100px] items-center justify-center text-sm font-medium">
            <span className="hidden sm:inline">Página </span>
            {table.getState().pagination.pageIndex + 1} de{" "}
            {table.getPageCount()}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              className="h-8 w-8 p-0 cursor-pointer hidden md:flex"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Ir a primera página</span>
              <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0 cursor-pointer"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Ir a página anterior</span>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0 cursor-pointer"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Ir a página siguiente</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0 cursor-pointer hidden md:flex"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Ir a última página</span>
              <ChevronsRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>

      {/* Diálogo de confirmación para cancelar */}
      <AlertDialog open={!!pedidoACancelar} onOpenChange={() => setPedidoACancelar(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro de cancelar el pedido?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción cambiará el estatus del pedido a "Cancelado". 
              Esta acción no se puede deshacer fácilmente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdatingStatus}>No cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmarCancelacion}
              className="bg-destructive hover:bg-destructive/90"
              disabled={isUpdatingStatus}
            >
              {isUpdatingStatus ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Cancelando...
                </>
              ) : (
                'Sí, cancelar pedido'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Diálogo de confirmación para embarcar */}
      <AlertDialog open={!!pedidoAEmbarcar} onOpenChange={() => setPedidoAEmbarcar(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Confirmar cambio a Embarcado?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción cambiará el estatus del pedido de "Surtido" a "Embarcado". 
              Confirma que el pedido está listo para ser enviado al cliente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdatingStatus}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmarEmbarcado}
              className="bg-purple-600 hover:bg-purple-700"
              disabled={isUpdatingStatus}
            >
              {isUpdatingStatus ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Embarcando...
                </>
              ) : (
                'Sí, cambiar a Embarcado'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Diálogo de confirmación para entregar */}
      <AlertDialog open={!!pedidoAEntregar} onOpenChange={() => setPedidoAEntregar(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Confirmar cambio a Entregado?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción cambiará el estatus del pedido de "Embarcado" a "Entregado". 
              Confirma que el pedido ha sido recibido por el cliente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdatingStatus}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmarEntregado}
              className="bg-primary hover:bg-primary/90"
              disabled={isUpdatingStatus}
            >
              {isUpdatingStatus ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Actualizando...
                </>
              ) : (
                'Sí, cambiar a Entregado'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
} 
