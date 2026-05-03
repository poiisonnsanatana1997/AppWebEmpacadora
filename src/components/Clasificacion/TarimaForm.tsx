import React from 'react';
import { TarimaClasificacionDTO } from '@/types/OrdenesEntrada/ordenesEntradaCompleto.types';
import { CreateTarimaDTO } from '@/types/Tarimas/tarima.types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Textarea } from '../ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { NumericFormat } from 'react-number-format';
import Package from 'lucide-react/dist/esm/icons/package';
import Save from 'lucide-react/dist/esm/icons/save';
import X from 'lucide-react/dist/esm/icons/x';
import Info from 'lucide-react/dist/esm/icons/info';

import { SelectorPedidos } from './SelectorClientes';
import { TarimasService } from '@/services/tarimas.service';
import { toast } from 'sonner';
import { getMexicoLocalISOString } from '@/utils/dateUtils';
import { PedidoClientePorAsignarDTO } from '@/types/PedidoCliente/pedidoCliente.types';

// Schema de validación simplificado
const tarimaFormSchema = z.object({
  tipo: z.string().min(1, "El tipo es requerido"),
  cantidad: z.number().min(1, "La cantidad debe ser mayor a 0").max(1000, "Máximo 1000 cajas"),
  peso: z.number().min(0.01, "El peso debe ser mayor a 0").max(100, "Máximo 100 kg por caja"),
  cantidadTarimas: z.number().min(1, "Debe generar al menos 1 tarima").max(20, "Máximo 20 tarimas"),
  idPedidoCliente: z.number().optional(),
  upc: z.string().max(50, "Máximo 50 caracteres").optional(),
  observaciones: z.string().max(200, "Máximo 200 caracteres").optional(),
});

// El tipo PedidoClienteOption ya no es necesario ya que usamos PedidoClienteConDetallesDTO del servicio

type TarimaFormData = z.infer<typeof tarimaFormSchema>;

const EMPTY_CLASIFICACIONES: any[] = [];

interface TarimaFormProps {
  open: boolean;
  onClose: () => void;
  tarima?: TarimaClasificacionDTO;
  clasificacionId: number;
  idProducto?: number;
  onSuccess?: () => void;
  clasificaciones?: any[];
  onValidate?: (peso: number) => { isValid: boolean; message: string };
  pedidoSeleccionado?: PedidoClientePorAsignarDTO | null;
}

// Componente para input numérico con formato
const StyledNumericInput = React.forwardRef<HTMLInputElement, any>((props, ref) => {
  const { onValueChange, value, ...rest } = props;
  return (
    <NumericFormat
      {...rest}
      getInputRef={ref}
      thousandSeparator
      decimalScale={2}
      fixedDecimalScale
      allowNegative={false}
      inputMode="decimal"
      autoComplete="off"
      value={value}
      onValueChange={onValueChange}
      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    />
  );
});
StyledNumericInput.displayName = 'StyledNumericInput';

// Componente para input numérico entero
const StyledIntegerInput = React.forwardRef<HTMLInputElement, any>((props, ref) => {
  const { onValueChange, value, ...rest } = props;
  return (
    <NumericFormat
      {...rest}
      getInputRef={ref}
      thousandSeparator
      decimalScale={0}
      allowNegative={false}
      inputMode="numeric"
      autoComplete="off"
      value={value}
      onValueChange={onValueChange}
      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    />
  );
});
StyledIntegerInput.displayName = 'StyledIntegerInput';

export const TarimaForm: React.FC<TarimaFormProps> = ({
  open,
  onClose,
  tarima,
  clasificacionId,
  idProducto,
  onSuccess,
  clasificaciones = EMPTY_CLASIFICACIONES,
  onValidate,
  pedidoSeleccionado
}) => {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [pedidoSeleccionadoLocal, setPedidoSeleccionadoLocal] = React.useState<PedidoClientePorAsignarDTO | null>(null);
  const form = useForm<TarimaFormData>({
    resolver: zodResolver(tarimaFormSchema),
    defaultValues: {
      tipo: '',
      cantidad: tarima?.tarima.cantidad || 0,
      peso: tarima?.peso || 0,
      cantidadTarimas: 1,
      idPedidoCliente: undefined,
      upc: tarima?.tarima.upc || '',
      observaciones: tarima?.tarima.observaciones || '',
    },
    mode: 'onChange',
  });

  React.useEffect(() => {
    if (open) {
      form.reset({
        tipo: '',
        cantidad: tarima?.tarima.cantidad || 0,
        peso: tarima?.peso || 0,
        cantidadTarimas: 1,
        idPedidoCliente: undefined,
        upc: tarima?.tarima.upc || '',
        observaciones: tarima?.tarima.observaciones || '',
      });
      setPedidoSeleccionadoLocal(null);
    }
  }, [open, tarima]);

  const handleSubmitForm = async (data: TarimaFormData, estatus: 'COMPLETA' | 'PARCIAL') => {
    const validacionPedido = validarCantidadPedido(data.cantidad, data.cantidadTarimas);
    if (!validacionPedido.isValid) {
      toast.error(validacionPedido.message);
      return;
    }

    if (onValidate) {
      const validation = onValidate(pesoTotal);
      if (!validation.isValid) {
        toast.error(validation.message);
        return;
      }
      if (validation.message) {
        toast.warning(validation.message);
      }
    }

    try {
      setIsSubmitting(true);
      const tarimasData: CreateTarimaDTO = {
        estatus,
        fechaRegistro: getMexicoLocalISOString(),
        tipo: data.tipo,
        cantidad: data.cantidad,
        peso: data.peso,
        upc: data.upc || undefined,
        observaciones: data.observaciones || undefined,
        idClasificacion: clasificacionId,
        idPedidoCliente: data.idPedidoCliente || undefined,
        cantidadTarimas: data.cantidadTarimas,
      };
      await TarimasService.crearTarima(tarimasData);
      toast.success('Tarima(s) guardada(s) correctamente');
      onClose();
      onSuccess?.();
    } catch (error) {
      toast.error('Error al guardar la(s) tarima(s)');
      console.error('Error al guardar las tarimas:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    onClose();
  };

  const { cantidad, peso, cantidadTarimas, tipo } = form.watch();
  const pesoTotal = cantidad * peso * cantidadTarimas;

  // Función para validar cantidad de cajas del pedido
  const validarCantidadPedido = (cantidad: number, cantidadTarimas: number) => {
    if (!pedidoSeleccionadoLocal) return { isValid: true, message: '' };
    if (pedidoSeleccionadoLocal.cantidad === 0) return { isValid: true, message: '' };

    const cantidadTotal = cantidad * cantidadTarimas;
    const cantidadDisponible = pedidoSeleccionadoLocal.cantidad;

    if (cantidadTotal > cantidadDisponible) {
      return {
        isValid: false,
        message: `La cantidad total de cajas (${cantidadTotal}) excede la cantidad disponible del pedido (${cantidadDisponible} cajas)`
      };
    }

    return { isValid: true, message: '' };
  };

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] p-0 overflow-y-auto">
        <div className="p-6">
          <DialogHeader className="space-y-4">
            <div className="flex items-center justify-between pr-4">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                <DialogTitle>{tarima ? 'Editar Tarima' : 'Nueva Tarima'}</DialogTitle>
              </div>
            </div>
            <DialogDescription>
              {tarima
                ? 'Modifica la información de la tarima.'
                : 'Registra una nueva tarima en la clasificación.'
              }
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form className="space-y-4">
              {/* Información básica */}
              <div className="border border-border rounded-lg p-4 mb-4 bg-muted">
                <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Información Básica
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="tipo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo de Tarima</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona el tipo" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="XL">XL</SelectItem>
                            <SelectItem value="L">L</SelectItem>
                            <SelectItem value="M">M</SelectItem>
                            <SelectItem value="S">S</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="cantidadTarimas"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cantidad de Tarimas</FormLabel>
                        <FormControl>
                          <StyledIntegerInput
                            value={field.value}
                            onValueChange={(values) => {
                              field.onChange(values.floatValue ?? 1);
                            }}
                            onBlur={field.onBlur}
                            name={field.name}
                            placeholder="1"
                            disabled={!!tarima}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="upc"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>UPC (opcional)</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Código UPC"
                            maxLength={50}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Selección de Pedido Cliente */}
              <div className="border border-border rounded-lg p-4 mb-4 bg-muted">
                <FormField
                  control={form.control}
                  name="idPedidoCliente"
                  render={({ field }) => (
                    <FormItem>
                      <SelectorPedidos
                        tipo={tipo}
                        idProducto={idProducto}
                        value={field.value || 0}
                        onValueChange={(value) => {
                          if (value === 0) {
                            // Sin asignar
                            field.onChange(undefined);
                            form.setValue('peso', 0);
                          } else {
                            field.onChange(value);
                          }
                        }}
                        onPedidoSelect={(pedido) => {
                          setPedidoSeleccionadoLocal(pedido);
                          if (pedido) {
                            form.setValue('peso', pedido.pesoCajaCliente);
                          } else {
                            form.setValue('peso', 0);
                          }
                        }}
                        disabled={!tipo}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Detalles del contenido */}
              <div className="border border-border rounded-lg p-4 mb-4 bg-muted">
                <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Contenido de la Tarima
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="cantidad"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cantidad de Cajas</FormLabel>
                        <FormControl>
                          <StyledIntegerInput
                            value={field.value}
                            onValueChange={(values) => {
                              field.onChange(values.floatValue ?? 0);
                            }}
                            onBlur={field.onBlur}
                            name={field.name}
                            placeholder="0"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="peso"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Peso por Caja (kg)</FormLabel>
                        <FormControl>
                          <StyledNumericInput
                            value={field.value}
                            onValueChange={(values) => {
                              field.onChange(values.floatValue ?? 0);
                            }}
                            onBlur={field.onBlur}
                            name={field.name}
                            placeholder="0.00"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Resumen calculado */}
                <div className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-md">
                  <div className="text-sm font-medium text-foreground">
                    Resumen: {cantidad} cajas × {peso} kg × {cantidadTarimas} tarimas = {pesoTotal.toFixed(2)} kg total
                  </div>
                  {pedidoSeleccionadoLocal ? (
                    <div className="text-sm text-muted-foreground mt-2">
                      <strong>Pedido seleccionado:</strong> {pedidoSeleccionadoLocal.cantidad} cajas disponibles
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Observaciones */}
              <div className="border border-border rounded-lg p-4 mb-4 bg-muted">
                <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Info className="h-4 w-4" />
                  Observaciones (Opcional)
                </h3>
                <FormField
                  control={form.control}
                  name="observaciones"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          placeholder="Observaciones adicionales..."
                          className="resize-none"
                          rows={2}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <DialogFooter className="mt-6 flex gap-2">
                <Button
                  type="button"
                  className="bg-white border-2 border-green-500 text-green-700 hover:bg-green-50 hover:border-green-600 font-medium transition-colors duration-200"
                  disabled={isSubmitting}
                  onClick={form.handleSubmit((data) => handleSubmitForm(data, 'COMPLETA'))}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {isSubmitting ? 'Guardando...' : 'Guardar Completa'}
                </Button>
                <Button
                  type="button"
                  className="bg-white border-2 border-primary text-blue-700 hover:bg-primary/10 hover:border-primary font-medium transition-colors duration-200"
                  disabled={isSubmitting}
                  onClick={form.handleSubmit((data) => handleSubmitForm(data, 'PARCIAL'))}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {isSubmitting ? 'Guardando...' : 'Guardar Parcial'}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel}>
                  <X className="h-4 w-4 mr-2" />
                  Cancelar
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
};
