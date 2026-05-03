import React from "react";
import { useLocation } from "react-router-dom";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { SidebarApp } from "./SidebarApp";
import { Separator } from "@/components/ui/separator";

// Mapa ruta → etiqueta para el breadcrumb del header
const routeLabels: Record<string, string> = {
  "/home":                          "Inicio",
  "/ordenes-entrada":               "Órdenes de Entrada",
  "/inventario":                    "Inventario",
  "/pedidos-cliente":               "Pedidos Cliente",
  "/pedidos-cliente/crear":         "Nuevo Pedido",
  "/productos":                     "Productos",
  "/clientes":                      "Clientes",
  "/proveedores":                   "Proveedores",
  "/usuarios":                      "Usuarios",
  "/clasificacion-orden":           "Clasificación",
  "/reports":                       "Reportes",
  "/settings":                      "Configuración",
};

function getRouteLabel(pathname: string): string {
  // Coincidencia exacta primero
  if (routeLabels[pathname]) return routeLabels[pathname];
  // Coincidencia por prefijo (rutas con parámetros)
  const match = Object.keys(routeLabels).find((key) => pathname.startsWith(key));
  return match ? routeLabels[match] : "Sistema";
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const pageLabel = getRouteLabel(location.pathname);

  return (
    <SidebarProvider>
      <SidebarApp />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 px-4">
          <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-foreground" />
          <Separator orientation="vertical" className="h-4 mx-1 opacity-40" />
          <span className="text-sm font-medium text-foreground/80 tracking-tight">
            {pageLabel}
          </span>
        </header>
        <main className="flex-1 p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
