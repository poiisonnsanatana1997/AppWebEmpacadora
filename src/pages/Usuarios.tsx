/**
 * Página principal de gestión de usuarios
 * Permite crear, actualizar y gestionar usuarios
 */

import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Toaster } from 'sonner';

import { UsuarioTable } from '@/components/Usuarios/UsuarioTable';
import { TableHeader } from '@/components/Usuarios/TableHeader';
import { ActualizarUsuarioModal } from '@/components/Usuarios/ActualizarUsuarioModal';
import { CrearUsuarioModal } from '@/components/Usuarios/CrearUsuarioModal';
import { useUsuarios } from '@/hooks/usuarios/useUsuarios';

export default function Usuarios() {
  const {
    usuarios,
    isLoading,
    isModalOpen,
    selectedUsuario,
    cargarUsuarios,
    handleOpenModal,
    handleCloseModal,
    onSubmit,
    toggleEstadoUsuario
  } = useUsuarios();

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg border border-border overflow-hidden w-full"
        >
          <TableHeader onNewUserClick={handleOpenModal} />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="p-2 overflow-x-auto bg-white w-full"
          >
            <UsuarioTable
              usuarios={usuarios}
              loading={isLoading}
              error={null}
              onEdit={handleOpenModal}
              onToggleStatus={toggleEstadoUsuario}
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {selectedUsuario ? (
        <ActualizarUsuarioModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={onSubmit}
          usuario={selectedUsuario}
        />
      ) : (
        <CrearUsuarioModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSubmit={onSubmit}
        />
      )}
    </motion.div>
  );
}
