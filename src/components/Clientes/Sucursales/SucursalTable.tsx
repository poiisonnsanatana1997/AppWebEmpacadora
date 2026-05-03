import React from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../../ui/table';
import { Button } from '../../ui/button';
import { ActivoBadge } from '@/components/ui/status-badges';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '../../ui/dropdown-menu';
import { MoreHorizontal, Edit, Trash2, MapPin, Phone, Mail, Building2, User, Calendar, Hash } from 'lucide-react';
import { SucursalDTO } from '../../../types/Sucursales/sucursales.types';
import { format } from 'date-fns';

interface SucursalTableProps {
  sucursales: SucursalDTO[];
  onEdit: (sucursal: SucursalDTO) => void;
  onDelete: (id: number) => void;
  loading?: boolean;
}

export const SucursalTable: React.FC<SucursalTableProps> = ({
  sucursales,
  onEdit,
  onDelete,
  loading = false
}) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Cargando sucursales...</div>
      </div>
    );
  }

  if (sucursales.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="bg-muted rounded-full p-4 mb-4">
          <Building2 className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          No hay sucursales registradas
        </h3>
        <p className="text-sm text-muted-foreground text-center max-w-sm">
          Este cliente aún no tiene sucursales registradas. Crea la primera sucursal para comenzar.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header de la tabla */}
      <div className="bg-muted px-4 py-3 border-b border-border">
        <h3 className="font-semibold text-foreground">Lista de Sucursales</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Haz clic en los tres puntos para editar o eliminar una sucursal
        </p>
      </div>

      {/* Contenedor de scroll para la tabla */}
      <div className="flex-1 overflow-auto">
        <div className="min-w-[800px]">
          <Table>
            <TableHeader className="sticky top-0 bg-muted z-10">
              <TableRow>
                <TableHead className="w-[180px] font-semibold text-foreground">Sucursal</TableHead>
                <TableHead className="w-[220px] font-semibold text-foreground">Dirección</TableHead>
                <TableHead className="w-[180px] font-semibold text-foreground">Contacto</TableHead>
                <TableHead className="w-[100px] font-semibold text-foreground">Estado</TableHead>
                <TableHead className="w-[120px] font-semibold text-foreground">Fecha</TableHead>
                <TableHead className="w-[80px] font-semibold text-foreground">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sucursales.map((sucursal, index) => (
                <TableRow 
                  key={sucursal.id} 
                  className={`hover:bg-muted transition-colors ${
                    index % 2 === 0 ? 'bg-white' : 'bg-muted'
                  }`}
                >
                  <TableCell className="py-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 p-2 rounded-lg">
                        <Building2 className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground text-sm">{sucursal.nombre}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Hash className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">ID: {sucursal.id}</span>
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell className="py-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-sm text-foreground truncate" title={sucursal.direccion}>
                        {sucursal.direccion}
                      </span>
                    </div>
                  </TableCell>
                  
                  <TableCell className="py-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Phone className="h-3 w-3 text-green-500 flex-shrink-0" />
                        <span className="text-sm font-medium text-foreground">{sucursal.telefono}</span>
                      </div>
                      {sucursal.correo && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3 text-blue-500 flex-shrink-0" />
                          <span className="text-xs text-muted-foreground truncate" title={sucursal.correo}>
                            {sucursal.correo}
                          </span>
                        </div>
                      )}
                      {sucursal.encargadoAlmacen && (
                        <div className="flex items-center gap-2">
                          <User className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                          <span className="text-xs text-muted-foreground truncate" title={sucursal.encargadoAlmacen}>
                            {sucursal.encargadoAlmacen}
                          </span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  
                  <TableCell className="py-3">
                    <ActivoBadge activo={sucursal.activo} labelActivo="Activa" labelInactivo="Inactiva" />
                  </TableCell>
                  
                  <TableCell className="py-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                      <div className="text-sm">
                        <p className="font-medium text-foreground">
                          {format(new Date(sucursal.fechaRegistro), 'dd/MM/yyyy')}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(sucursal.fechaRegistro), 'HH:mm')}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell className="py-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0 hover:bg-muted"
                        >
                          <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-36">
                        <DropdownMenuItem 
                          onClick={() => onEdit(sucursal)} 
                          className="text-sm cursor-pointer"
                        >
                          <Edit className="h-4 w-4 mr-2 text-primary" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => onDelete(sucursal.id)}
                          className="text-sm cursor-pointer text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};
