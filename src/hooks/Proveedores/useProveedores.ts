import { useState, useCallback } from "react";
import { ProveedoresService } from "@/services/proveedores.service";
import type { ProveedorCompletoDto, CrearProveedorDto, ActualizarProveedorDto } from "@/types/Proveedores/proveedores.types";

export const useProveedores = () => {
  const [proveedores, setProveedores] = useState<ProveedorCompletoDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Obtener todos los proveedores
  const cargarProveedores = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ProveedoresService.obtenerProveedores();
      setProveedores(data);
    } catch (err: any) {
      setError(err.message || "Error al cargar proveedores");
    } finally {
      setLoading(false);
    }
  }, []);

  // Obtener proveedor por ID
  const obtenerProveedor = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      return await ProveedoresService.obtenerProveedor(id);
    } catch (err: any) {
      setError(err.message || "Error al obtener proveedor");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Crear proveedor
  const crearProveedor = useCallback(async (data: CrearProveedorDto) => {
    setLoading(true);
    setError(null);
    try {
      const nuevo = await ProveedoresService.crearProveedor(data);
      setProveedores(prev => [...prev, nuevo]);
      return nuevo;
    } catch (err: any) {
      setError(err.message || "Error al crear proveedor");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Actualizar proveedor
  const actualizarProveedor = useCallback(async (id: number, data: ActualizarProveedorDto) => {
    setLoading(true);
    setError(null);
    try {
      const actualizado = await ProveedoresService.actualizarProveedor(id, data);
      setProveedores(prev => prev.map(p => p.id === id ? actualizado : p));
      return actualizado;
    } catch (err: any) {
      setError(err.message || "Error al actualizar proveedor");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Eliminar proveedor
  const eliminarProveedor = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      await ProveedoresService.eliminarProveedor(id);
      setProveedores(prev => prev.filter(p => p.id !== id));
    } catch (err: any) {
      setError(err.message || "Error al eliminar proveedor");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Cambiar estado del proveedor (activar/desactivar)
  // Recibe el objeto completo para evitar depender del array reactivo
  const cambiarEstadoProveedor = useCallback(async (proveedor: ProveedorCompletoDto, activo: boolean) => {
    try {
      const datosActualizados = {
        nombre: proveedor.nombre,
        rfc: proveedor.rfc,
        telefono: proveedor.telefono,
        correo: proveedor.correo,
        direccionFiscal: proveedor.direccionFiscal,
        activo: activo,
        situacionFiscal: null // No enviamos archivo en cambio de estado
      };

      const proveedorActualizado = await ProveedoresService.actualizarProveedor(proveedor.id, datosActualizados);
      setProveedores(prev => prev.map(p => p.id === proveedor.id ? proveedorActualizado : p));
      return proveedorActualizado;
    } catch (err: any) {
      setError(err.message || "Error al cambiar estado del proveedor");
      throw err;
    }
  }, []); // sin dependencias en el array reactivo

  return {
    proveedores,
    loading,
    error,
    cargarProveedores,
    obtenerProveedor,
    crearProveedor,
    actualizarProveedor,
    eliminarProveedor,
    cambiarEstadoProveedor,
    setProveedores // Útil para recarga manual o importación masiva
  };
}; 