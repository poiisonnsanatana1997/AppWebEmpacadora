import { useState, useCallback } from 'react';
import { ProductoDto, BaseProductoDto } from '@/types/Productos/productos.types';
import { ProductosService } from '@/services/productos.service';
import { useGlobalCache } from '@/hooks/useGlobalCache';
import { logError } from '@/utils/logger';

export const useProductos = () => {
  const { productos, isLoading: cacheLoading, error: cacheError, fetchProductos } = useGlobalCache();
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProducto, setSelectedProducto] = useState<ProductoDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cargarProductos = useCallback(async () => {
    try {
      setError(null);
      await fetchProductos();
    } catch (err: any) {
      logError('Error al cargar productos', err);
      if (err?.response?.status !== 401) {
        setError('Error al cargar los productos. Por favor, intenta nuevamente.');
      }
    }
  }, [fetchProductos]);

  const handleOpenModal = useCallback((producto?: ProductoDto) => {
    if (producto) {
      setSelectedProducto(producto);
    } else {
      setSelectedProducto(null);
    }
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedProducto(null);
  }, []);

  const onSubmit = useCallback(async (data: BaseProductoDto) => {
    try {
      setIsLoading(true);
      setError(null);
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value.toString());
      });

      if (selectedProducto) {
        await ProductosService.actualizarProducto(selectedProducto.id, formData);
      } else {
        await ProductosService.crearProducto(formData);
      }
      await cargarProductos();
      handleCloseModal();
    } catch (err: any) {
      logError('Error al guardar producto', err);
      if (err?.response?.status !== 401) {
        setError('Error al guardar el producto. Por favor, intenta nuevamente.');
      }
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [selectedProducto, cargarProductos, handleCloseModal]);

  const handleDelete = useCallback(async (id: number) => {
    try {
      setError(null);
      await ProductosService.eliminarProducto(id);
      await cargarProductos();
    } catch (err: any) {
      logError('Error al eliminar producto', err);
      if (err?.response?.status !== 401) {
        setError('Error al eliminar el producto. Por favor, intenta nuevamente.');
      }
      throw err;
    }
  }, [cargarProductos]);

  return {
    productos,
    isLoading: isLoading || cacheLoading.productos,
    isModalOpen,
    selectedProducto,
    error: error || cacheError.productos,
    cargarProductos,
    handleOpenModal,
    handleCloseModal,
    onSubmit,
    handleDelete
  };
}; 