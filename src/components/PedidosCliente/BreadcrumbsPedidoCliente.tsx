import React from 'react';
import { ChevronRight, Home, ClipboardList, PackagePlus, FileCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BreadcrumbsPedidoClienteProps {
  currentStep: string;
}

export const BreadcrumbsPedidoCliente: React.FC<BreadcrumbsPedidoClienteProps> = ({
  currentStep,
}) => {
  const steps = [
    { key: 'informacion', label: 'Información Básica', icon: ClipboardList },
    { key: 'ordenes', label: 'Órdenes', icon: PackagePlus },
    { key: 'resumen', label: 'Resumen', icon: FileCheck },
  ];

  const currentStepIndex = steps.findIndex(step => step.key === currentStep);

  return (
    <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-4">
      <Link
        to="/pedidos-cliente"
        className="flex items-center hover:text-foreground transition-colors"
      >
        <Home className="h-4 w-4 mr-1" />
        Pedidos Cliente
      </Link>
      
      <ChevronRight className="h-4 w-4" />
      
      <span className="flex items-center text-foreground font-medium">
        <PackagePlus className="h-4 w-4 mr-1" />
        Crear Nuevo Pedido
      </span>
      
      {currentStep !== 'informacion' && (() => {
        const step = steps[currentStepIndex];
        if (!step) return null;
        const StepIcon = step.icon;
        return (
          <>
            <ChevronRight className="h-4 w-4" />
            <span className="flex items-center text-foreground font-medium">
              <StepIcon className="h-4 w-4 mr-1" />
              {step.label}
            </span>
          </>
        );
      })()}
    </nav>
  );
}; 