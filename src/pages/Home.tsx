import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Package,
  Users,
  ShoppingCart,
  Warehouse,
  Plus,
  TrendingUp,
  Clock,
  AlertCircle,
  ArrowRight,
  Calendar,
  Box
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import styled from 'styled-components';

// ── Styled components ────────────────────────────────────
const HomeContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
`;

// Banner de bienvenida — verde oscuro de marca, continuidad con sidebar y login
const WelcomeSection = styled.div`
  background: linear-gradient(135deg, #0f2419 0%, #1a3d28 100%);
  color: white;
  padding: clamp(1.5rem, 5vw, 2.5rem);
  border-radius: 0.75rem;
  margin-bottom: clamp(1.5rem, 4vw, 2rem);
  border: 1px solid rgba(187,247,208,0.08);
  position: relative;
  overflow: hidden;

  /* Patrón sutil — continuidad con login */
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      repeating-linear-gradient(
        45deg,
        rgba(255,255,255,0.02) 0px,
        rgba(255,255,255,0.02) 1px,
        transparent 1px,
        transparent 48px
      ),
      repeating-linear-gradient(
        -45deg,
        rgba(255,255,255,0.02) 0px,
        rgba(255,255,255,0.02) 1px,
        transparent 1px,
        transparent 48px
      );
    pointer-events: none;
  }

  /* Círculo decorativo */
  &::after {
    content: '';
    position: absolute;
    bottom: -60px;
    right: -60px;
    width: 240px;
    height: 240px;
    border-radius: 50%;
    background: rgba(22,163,74,0.07);
    pointer-events: none;
  }
`;

const WelcomeTitle = styled.h1`
  font-size: clamp(1.25rem, 4vw, 1.625rem);
  font-weight: 600;
  margin-bottom: 0.375rem;
  letter-spacing: -0.02em;
  color: #bbf7d0;
  position: relative;
`;

const WelcomeText = styled.p`
  font-size: clamp(0.875rem, 2.5vw, 1rem);
  color: rgba(187,247,208,0.65);
  line-height: 1.6;
  margin-bottom: 1rem;
  max-width: 520px;
  position: relative;
`;

const DateTimeText = styled.p`
  font-size: 0.8125rem;
  color: rgba(187,247,208,0.45);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.375rem;
  position: relative;
`;

// Grid métricas
const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const MetricCard = styled(Card)`
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  border-color: rgba(0,0,0,0.08);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.07);
  }

  @media (max-width: 480px) {
    &:hover { transform: none; }
  }
`;

// Paneles de acciones y actividad
const ContentPanel = styled.div`
  background: var(--card);
  border-radius: 0.75rem;
  padding: clamp(1.25rem, 4vw, 1.75rem);
  margin-bottom: 1.25rem;
  border: 1px solid rgba(0,0,0,0.08);
`;

const ActionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 0.75rem;
  margin-top: 1.25rem;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const ActionButton = styled(Button)`
  height: auto;
  padding: 1.125rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;

  @media (max-width: 480px) {
    flex-direction: row;
    justify-content: flex-start;
    padding: 0.75rem 1rem;
  }
`;

const ActivityItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.875rem 0;
  border-bottom: 1px solid rgba(0,0,0,0.05);

  &:last-child { border-bottom: none; }

  @media (max-width: 480px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
`;

const ActivityInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.875rem;
  flex: 1;
`;

const ActivityIcon = styled.div<{ $color: string }>`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: ${(p) => p.$color};
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
`;

const ActivityDetails = styled.div`
  flex: 1;
  min-width: 0;
`;

const ActivityTitle = styled.h4`
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--foreground);
  margin: 0 0 0.2rem;
  line-height: 1.3;
`;

const ActivityDescription = styled.p`
  font-size: 0.75rem;
  color: var(--muted-foreground);
  margin: 0;
  line-height: 1.4;
`;

const ActivityTime = styled.span`
  font-size: 0.75rem;
  color: var(--muted-foreground);
  white-space: nowrap;
  opacity: 0.7;
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0;
`;

const SectionTitle = styled.h2`
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--foreground);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

// ── Component ────────────────────────────────────────────
export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentDateTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const metrics = {
    ordenesEntrada: { total: 156, pendientes: 12 },
    productos:      { total: 89,  activos: 76 },
    clientes:       { total: 45,  activos: 42 },
    inventario:     { total: 1250, alertas: 3 },
  };

  const recentActivity = [
    {
      id: 1,
      title:       'Nueva Orden de Entrada',
      description: 'Orden #OE-2024-001 recibida de Proveedor ABC',
      time:        'Hace 2 horas',
      icon:        <Package size={16} />,
      color:       '#16a34a',   // verde — acción de entrada (dominio principal)
    },
    {
      id: 2,
      title:       'Pedido de Cliente',
      description: 'Pedido #PC-2024-045 procesado para Cliente XYZ',
      time:        'Hace 4 horas',
      icon:        <ShoppingCart size={16} />,
      color:       '#0891b2',   // cyan — salida/cliente
    },
    {
      id: 3,
      title:       'Actualización de Inventario',
      description: 'Stock actualizado para Producto DEF',
      time:        'Hace 6 horas',
      icon:        <Warehouse size={16} />,
      color:       '#d97706',   // ámbar — operación interna
    },
    {
      id: 4,
      title:       'Alerta de Stock Bajo',
      description: 'Producto GHI requiere reabastecimiento',
      time:        'Hace 8 horas',
      icon:        <AlertCircle size={16} />,
      color:       '#dc2626',   // rojo — alerta
    },
  ];

  const handleQuickAction = (action: string) => {
    const routes: Record<string, string> = {
      'orden-entrada':  '/ordenes-entrada',
      'pedido-cliente': '/pedidos-cliente/crear',
      'inventario':     '/inventario',
      'productos':      '/productos',
    };
    if (routes[action]) navigate(routes[action]);
  };

  const formatDateTime = (date: Date) =>
    date.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <HomeContainer>
      {/* Banner de bienvenida */}
      <WelcomeSection>
        <WelcomeTitle>
          Bienvenido, {user?.name || 'Usuario'}
        </WelcomeTitle>
        <WelcomeText>
          Plataforma integral de control y gestión de empaque.
        </WelcomeText>
        <DateTimeText>
          <Calendar size={13} />
          {formatDateTime(currentDateTime)}
        </DateTimeText>
      </WelcomeSection>

      {/* Métricas */}
      <MetricsGrid>
        <MetricCard>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Órdenes de Entrada</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight">{metrics.ordenesEntrada.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <Badge variant="secondary" className="mr-1 text-xs">
                {metrics.ordenesEntrada.pendientes} pendientes
              </Badge>
            </p>
          </CardContent>
        </MetricCard>

        <MetricCard>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Productos</CardTitle>
            <Box className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight">{metrics.productos.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <Badge variant="outline" className="mr-1 text-xs">
                {metrics.productos.activos} activos
              </Badge>
            </p>
          </CardContent>
        </MetricCard>

        <MetricCard>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clientes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight">{metrics.clientes.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <Badge variant="outline" className="mr-1 text-xs">
                {metrics.clientes.activos} activos
              </Badge>
            </p>
          </CardContent>
        </MetricCard>

        <MetricCard>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inventario</CardTitle>
            <Warehouse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tracking-tight">{metrics.inventario.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              <Badge variant="destructive" className="mr-1 text-xs">
                {metrics.inventario.alertas} alertas
              </Badge>
            </p>
          </CardContent>
        </MetricCard>
      </MetricsGrid>

      {/* Acciones rápidas */}
      <ContentPanel>
        <SectionHeader>
          <SectionTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
            Acciones Rápidas
          </SectionTitle>
        </SectionHeader>
        <ActionsGrid>
          <ActionButton onClick={() => handleQuickAction('orden-entrada')} variant="outline">
            <Plus className="h-5 w-5" />
            <span>Nueva Orden de Entrada</span>
          </ActionButton>
          <ActionButton onClick={() => handleQuickAction('pedido-cliente')} variant="outline">
            <ShoppingCart className="h-5 w-5" />
            <span>Crear Pedido Cliente</span>
          </ActionButton>
          <ActionButton onClick={() => handleQuickAction('inventario')} variant="outline">
            <Warehouse className="h-5 w-5" />
            <span>Ver Inventario</span>
          </ActionButton>
          <ActionButton onClick={() => handleQuickAction('productos')} variant="outline">
            <Package className="h-5 w-5" />
            <span>Gestionar Productos</span>
          </ActionButton>
        </ActionsGrid>
      </ContentPanel>

      {/* Actividad reciente */}
      <ContentPanel style={{ marginBottom: 0 }}>
        <SectionHeader>
          <SectionTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
            Actividad Reciente
          </SectionTitle>
          <Button variant="ghost" size="sm" className="text-primary hover:text-primary text-xs">
            Ver todo <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </SectionHeader>
        <div className="mt-3">
          {recentActivity.map((activity) => (
            <ActivityItem key={activity.id}>
              <ActivityInfo>
                <ActivityIcon $color={activity.color}>
                  {activity.icon}
                </ActivityIcon>
                <ActivityDetails>
                  <ActivityTitle>{activity.title}</ActivityTitle>
                  <ActivityDescription>{activity.description}</ActivityDescription>
                </ActivityDetails>
              </ActivityInfo>
              <ActivityTime>{activity.time}</ActivityTime>
            </ActivityItem>
          ))}
        </div>
      </ContentPanel>
    </HomeContainer>
  );
}
