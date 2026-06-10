/**
 * Página principal de gestión de proveedores
 * Permite crear, actualizar, eliminar y gestionar proveedores
 */

import { useEffect, useCallback, useState } from 'react';
import { motion } from 'motion/react';
import { Toaster, toast } from 'sonner';

import { ProveedorTable } from '@/components/Proveedores/ProveedorTable';
import { TableHeader } from '@/components/Proveedores/TableHeader';
import { CrearProveedorModal } from '@/components/Proveedores/CrearProveedorModal';
import { ActualizarProveedorModal } from '@/components/Proveedores/ActualizarProveedorModal';
import { DetalleProveedorModal } from '@/components/Proveedores/DetalleProveedorModal';
import { useProveedores } from '@/hooks/Proveedores/useProveedores';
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
import type { ProveedorCompletoDto } from '@/types/Proveedores/proveedores.types';
import { logError } from '@/utils/logger';

export default function Proveedores() {
  const {
    proveedores,
    loading,
    error,
    cargarProveedores,
    crearProveedor,
    actualizarProveedor,
    cambiarEstadoProveedor,
    obtenerProveedor,
  } = useProveedores();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProveedor, setSelectedProveedor] = useState<ProveedorCompletoDto | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [proveedorToDeactivate, setProveedorToDeactivate] = useState<ProveedorCompletoDto | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedProveedorForDetail, setSelectedProveedorForDetail] = useState<ProveedorCompletoDto | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    cargarProveedores();
  }, [cargarProveedores]);

  const handleNewProveedor = useCallback(() => {
    setSelectedProveedor(null);
    setIsModalOpen(true);
  }, []);

  const handleEditProveedor = useCallback((proveedor: ProveedorCompletoDto) => {
    setSelectedProveedor(proveedor);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedProveedor(null);
  }, []);

  const handleToggleStatus = useCallback(async (proveedor: ProveedorCompletoDto, currentStatus: boolean) => {
    if (currentStatus) {
      setProveedorToDeactivate(proveedor);
      setShowConfirmDialog(true);
    } else {
      try {
        await cambiarEstadoProveedor(proveedor, true);
        toast.success('Proveedor activado correctamente');
      } catch (err) {
        logError('Error al activar proveedor', err);
        toast.error('Error al activar proveedor');
      }
    }
  }, [cambiarEstadoProveedor]);

  const handleConfirmDeactivate = useCallback(async () => {
    if (proveedorToDeactivate) {
      try {
        await cambiarEstadoProveedor(proveedorToDeactivate, false);
        toast.success('Proveedor desactivado correctamente');
      } catch (err) {
        logError('Error al desactivar proveedor', err);
        toast.error('Error al desactivar proveedor');
      }
      setShowConfirmDialog(false);
      setProveedorToDeactivate(null);
    }
  }, [cambiarEstadoProveedor, proveedorToDeactivate]);

  const handleCancelDeactivate = useCallback(() => {
    setShowConfirmDialog(false);
    setProveedorToDeactivate(null);
  }, []);

  const handleViewDetail = useCallback(async (id: number) => {
    setDetailLoading(true);
    try {
      const proveedorCompleto = await obtenerProveedor(id);
      if (proveedorCompleto) {
        setSelectedProveedorForDetail(proveedorCompleto);
        setIsDetailModalOpen(true);
      } else {
        toast.error('No se pudo obtener la información del proveedor');
      }
    } catch (err) {
      logError('Error al obtener detalle del proveedor', err);
      toast.error('Error al cargar el detalle del proveedor');
    } finally {
      setDetailLoading(false);
    }
  }, [obtenerProveedor]);

  const handleCloseDetailModal = useCallback(() => {
    setIsDetailModalOpen(false);
    setSelectedProveedorForDetail(null);
    setDetailLoading(false);
  }, []);

  const onSubmit = useCallback(async (data: any) => {
    try {
      if (selectedProveedor) {
        await actualizarProveedor(selectedProveedor.id, data);
      } else {
        await crearProveedor(data);
      }
      handleCloseModal();
    } catch (err) {
      logError('Error al guardar proveedor', err);
    }
  }, [selectedProveedor, actualizarProveedor, crearProveedor, handleCloseModal]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen flex flex-col justify-start bg-transparent w-full"
    >
      <Toaster richColors position="top-right" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-500 mb-4 p-4 bg-red-50 border border-red-200 rounded-lg"
          >
            Error: {error}
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg border border-border overflow-hidden w-full"
        >
          <TableHeader onNewProveedorClick={handleNewProveedor} />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="p-2 overflow-x-auto bg-white w-full"
          >
            <ProveedorTable
              proveedores={proveedores}
              loading={loading}
              error={error}
              onEdit={handleEditProveedor}
              onToggleStatus={handleToggleStatus}
              onViewDetail={handleViewDetail}
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {selectedProveedor ? (
        <ActualizarProveedorModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={onSubmit}
          proveedor={selectedProveedor}
        />
      ) : (
        <CrearProveedorModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={onSubmit}
        />
      )}

      <DetalleProveedorModal
        isOpen={isDetailModalOpen}
        onClose={handleCloseDetailModal}
        proveedor={selectedProveedorForDetail}
        loading={detailLoading}
      />

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar desactivación</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Estás seguro de que deseas desactivar el proveedor "{proveedorToDeactivate?.nombre}"?
              <br />
              <br />
              <strong>Esta acción puede afectar las órdenes de entrada asociadas a este proveedor.</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelDeactivate}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeactivate}
              className="bg-red-600 hover:bg-red-700"
            >
              Desactivar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
