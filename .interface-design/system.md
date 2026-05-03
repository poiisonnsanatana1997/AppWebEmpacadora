# Interface Design System — AgroSmart / Empacadora

## Intent

**Quién:** Supervisores de planta, encargados de inventario, administradores. Usuarios densos de datos que toman decisiones rápidas en el piso de producción.

**Qué deben hacer:** Registrar órdenes, revisar inventario, aprobar pedidos, verificar pesos. Velocidad y claridad sobre estética decorativa.

**Cómo debe sentirse:** Robusto como la planta, limpio como un reporte de calidad. Industrial pero no frío. Verde agrícola — viene del campo, no de una pantalla de corporativo.

---

## Paleta de tokens (index.css :root)

| Token | Valor oklch | Hex aprox. | Uso |
|---|---|---|---|
| `--primary` | `oklch(0.55 0.14 145)` | `#16a34a` | Botones CTA, focus rings, acento |
| `--primary-foreground` | `oklch(0.985 0 0)` | `#ffffff` | Texto sobre primary |
| `--background` | `oklch(0.97 0.003 75)` | `#f5f4f2` | Fondo de página (blanco roto cálido) |
| `--card` | `oklch(0.99 0.002 75)` | `#fafaf9` | Superficie de tarjetas |
| `--foreground` | `oklch(0.14 0.008 60)` | `#1c1917` | Texto principal |
| `--muted-foreground` | `oklch(0.46 0.008 60)` | `#57534e` | Texto secundario |
| `--border` | `oklch(0.925 0.003 75)` | `~#e8e7e5` | Bordes estándar |
| `--ring` | `oklch(0.55 0.14 145)` | `#16a34a` | Focus ring (igual que primary) |
| `--sidebar` | `oklch(0.165 0.05 145)` | `#0f2419` | Sidebar — verde muy oscuro |
| `--sidebar-foreground` | `oklch(0.87 0.07 145)` | `#bbf7d0` | Texto en sidebar |
| `--sidebar-accent` | `oklch(0.245 0.06 145)` | `~#152c1c` | Hover / active en sidebar |
| `--sidebar-accent-foreground` | `oklch(0.90 0.07 145)` | `~#c5f7d8` | Texto en hover sidebar |

---

## Estrategia de profundidad

**Borders-only.** Sin sombras dramáticas. La jerarquía se lee a través de niveles de surface, no de elevación.

```
Página:     --background  (#f5f4f2)
Tarjeta:    --card        (#fafaf9)  + border rgba(0,0,0,0.08)
Modal/Pop:  --popover     (#ffffff)  + border + shadow sutil
Inputs:     --input       (#f0f0ef)  — más oscuro que card (inset)
```

Sombra permitida solo en hover de tarjeta métrica: `0 4px 12px rgba(0,0,0,0.07)`

---

## Tipografía

Sistema de 4 niveles:

| Nivel | Uso | Clases |
|---|---|---|
| Headline | Títulos de módulo | `text-2xl font-bold tracking-tight` |
| Section | Headers de sección | `text-base font-semibold` |
| Body | Contenido normal | `text-sm` |
| Meta | Labels, timestamps | `text-xs text-muted-foreground` |

---

## Espaciado

Base unit: **4px**. Escala: 4 / 8 / 12 / 16 / 24 / 32 / 48

```
Padding de página (main):           p-6   (Layout.tsx — no añadir en pages)
Table headers / section headers:    p-6   + border-b border-border bg-muted
Modal outer wrapper (div interno):  p-6   (DialogContent siempre p-0)
Form section groups (bordered):     p-4   border border-border rounded-lg bg-muted
Info / resumen panels:              p-4   bg-primary/5 border border-primary/20 rounded-md
Entre secciones de form:            space-y-4
Entre campos dentro de sección:     space-y-3
Gaps horizontales default:          gap-3 (micro: gap-2)
```

**Regla:** NO usar `p-3 sm:p-4`, `space-y-3 md:space-y-4` ni variantes responsivas — solo un valor fijo por nivel.

---

## Radio de borde

```
Inputs / botones:  0.5rem  (--radius)
Tarjetas:          0.75rem (rounded-xl en Card)
Modales:           0.75rem
Tags / badges:     0.25rem (rounded)
```

---

## Sidebar

- Fondo: `#0f2419` — continuidad con login brand panel
- Texto principal: `#bbf7d0` (--sidebar-foreground)
- Texto secundario: `text-sidebar-foreground/50`
- Active/hover bg: `--sidebar-accent` (~#152c1c)
- Avatar: `bg-sidebar-primary` (verde acento)
- NO usar `text-muted-foreground` dentro del sidebar — usa `text-sidebar-foreground/50`

---

## Componentes — Patrones

### Layout header
```tsx
<header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 px-4">
  <SidebarTrigger />
  <Separator orientation="vertical" className="h-4 mx-1 opacity-40" />
  <span className="text-sm font-medium text-foreground/80 tracking-tight">
    {pageLabel}
  </span>
</header>
```

### Banner de módulo (reemplaza WelcomeSection azul)
```tsx
// Verde oscuro con patrón diamante — continuidad con Login y Sidebar
background: linear-gradient(135deg, #0f2419 0%, #1a3d28 100%);
// Texto: color: #bbf7d0, subtext: rgba(187,247,208,0.65)
```

### Tarjetas métricas
```tsx
<Card className="border-border/80 hover:shadow-sm transition-shadow">
  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
    <CardTitle className="text-sm font-medium">{label}</CardTitle>
    <Icon className="h-4 w-4 text-muted-foreground" />
  </CardHeader>
  <CardContent>
    <div className="text-2xl font-bold tracking-tight">{value}</div>
    <Badge variant="secondary" className="mt-1 text-xs">{sub}</Badge>
  </CardContent>
</Card>
```

### Module Table Header (patrón a migrar)
```tsx
// Reemplazar: text-blue-700 → text-primary
// Reemplazar: bg-gray-50   → bg-card (o quitar bg)
// Reemplazar: border-gray-200 → border-border
<div className="p-5 border-b border-border bg-card">
  <div className="flex items-center justify-between gap-4">
    <h2 className="text-base font-semibold flex items-center gap-2">
      <Icon className="w-5 h-5 text-primary" />
      {title}
    </h2>
    <div className="flex gap-2">
      {/* botones */}
    </div>
  </div>
</div>
```

### Botón primario (automático via --primary)
```tsx
<Button>Acción</Button>           // verde #16a34a
<Button variant="outline">…</Button> // borde + texto oscuro
<Button variant="ghost">…</Button>   // solo texto, hover verde tint
```

---

## Colores semánticos en actividad/badges

| Significado | Color | Uso |
|---|---|---|
| Entrada / éxito | `#16a34a` verde | Órdenes recibidas, stock OK |
| Salida / info | `#0891b2` cyan | Pedidos cliente, exportaciones |
| Advertencia | `#d97706` ámbar | Alertas de operación |
| Error / alerta | `#dc2626` rojo | Stock bajo, errores |

---

## Archivos modificados (v1 — sistema base)

- `src/index.css` — tokens CSS completos
- `src/App.tsx` — eliminado backgroundColor hardcoded
- `src/components/Layout.tsx` — header con nombre de página
- `src/components/SidebarApp.tsx` — sidebar oscuro, textos corregidos
- `src/pages/Home.tsx` — banner verde, paleta consistente
- `src/pages/Login.tsx` — diseño split (referencia)

## Componentes de Badges — `@/components/ui/status-badges`

```tsx
import { TipoBadge, EstatusTarimaBadge, EstadoOrdenBadge,
         ActivoBadge, EstadoPedidoBadge, EstadoTarimaPedidoBadge }
  from '@/components/ui/status-badges';

<EstadoOrdenBadge estado={orden.estatus} />          // PENDIENTE / PROCESANDO / RECIBIDA / CLASIFICANDO / CLASIFICADO / CANCELADA
<EstadoPedidoBadge estado={pedido.estatus} />        // Pendiente / Surtiendo / Surtido / Embarcado / Entregado / Cancelado
<ActivoBadge activo={item.activo} onClick={fn} />    // Activo / Inactivo (onClick = toggle)
<TipoBadge tipo={tarima.tipo} />                     // XL / L / M / S
<EstatusTarimaBadge estatus={tarima.estatus} />      // COMPLETA / PARCIAL
<EstadoTarimaPedidoBadge estado={t.estado} />        // En Uso / Asignada / Completada
```

### Patrones completados (Etapas 1 y 2)

- **Etapa 1**: 137 archivos — todos los `text-gray-*`, `bg-gray-*`, `border-gray-*`, `text-slate-*`, hex hardcodeados, `text-blue-600` → `text-primary`
- **Etapa 2**: Componente unificado de badges, migrados ~25 archivos, eliminados ~15 statusConfig/getStatusBadge helpers
- **Icon containers**: `bg-blue-100` → `bg-primary/10` en todos los contenedores de ícono

### Patrones pendientes (Etapa 3)

Botones de acción semánticos en DropdownMenu:
- Cancelar/destructivo → `text-destructive focus:bg-destructive/10`
- Acciones especiales (Embarcar, Entregar) → revisar si necesitan variante dedicada
