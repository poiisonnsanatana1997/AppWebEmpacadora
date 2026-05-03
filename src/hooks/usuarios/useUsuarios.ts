import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { usuariosService } from '../../services/usuarios.service';
import type { UsuarioDto, CrearUsuarioDto, ActualizarUsuarioDto, UsuarioFormData } from '../../types/Usuarios/usuarios.type';
import { logError } from '@/utils/logger';

export const useUsuarios = () => {
  const [usuarios, setUsuarios] = useState<UsuarioDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUsuario, setSelectedUsuario] = useState<UsuarioDto | null>(null);

  const cargarUsuarios = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await usuariosService.obtenerUsuarios();
      setUsuarios(data);
    } catch (err) {
      logError('Error al cargar los usuarios', err);
      toast.error('Error al cargar los usuarios');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleOpenModal = useCallback((usuario?: UsuarioDto) => {
    setSelectedUsuario(usuario ?? null);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedUsuario(null);
  }, []);

  const onSubmit = useCallback(async (data: UsuarioFormData) => {
    try {
      if (selectedUsuario) {
        const usuarioParaActualizar: ActualizarUsuarioDto = {
          name: data.name,
          phoneNumber: data.phoneNumber,
          isActive: data.isActive
        };
        const actualizado = await usuariosService.actualizarUsuario(selectedUsuario.id, usuarioParaActualizar);
        setUsuarios(prev => prev.map(u => u.id === actualizado.id ? actualizado : u));
        toast.success('Usuario actualizado correctamente');
      } else {
        const usuarioParaCrear: CrearUsuarioDto = {
          name: data.name,
          username: data.username,
          password: data.password!,
          email: data.email,
          phoneNumber: data.phoneNumber,
          isActive: data.isActive,
          roleId: data.roleId
        };
        const nuevo = await usuariosService.crearUsuario(usuarioParaCrear);
        setUsuarios(prev => [...prev, nuevo]);
        toast.success('Usuario creado correctamente');
      }
      handleCloseModal();
    } catch (err) {
      logError('Error al guardar el usuario', err);
      toast.error('Error al guardar el usuario');
    }
  }, [selectedUsuario, handleCloseModal]);

  const toggleEstadoUsuario = useCallback(async (usuario: UsuarioDto, activo: boolean) => {
    try {
      const actualizado = await usuariosService.actualizarUsuario(usuario.id, {
        name: usuario.name,
        phoneNumber: usuario.phoneNumber,
        isActive: activo
      });
      setUsuarios(prev => prev.map(u => u.id === actualizado.id ? actualizado : u));
      toast.success(activo ? 'Usuario reactivado correctamente' : 'Usuario desactivado correctamente');
    } catch (err) {
      logError('Error al cambiar el estado del usuario', err);
      toast.error('Error al cambiar el estado del usuario');
    }
  }, []);

  return {
    usuarios,
    isLoading,
    isModalOpen,
    selectedUsuario,
    cargarUsuarios,
    handleOpenModal,
    handleCloseModal,
    onSubmit,
    toggleEstadoUsuario
  };
};
