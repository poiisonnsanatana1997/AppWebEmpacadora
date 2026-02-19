# Diseño: Órdenes opcionales en el wizard de creación de pedido cliente

**Fecha:** 2026-02-19
**Módulo:** PedidosCliente
**Alcance:** Solo el wizard en `/crear-pedido-cliente`

---

## Problema

El wizard de creación de pedido cliente (`/crear-pedido-cliente`) obliga al usuario a agregar al menos una orden antes de poder continuar al paso de Resumen. Esto bloquea el flujo cuando el usuario quiere crear primero el pedido y agregar órdenes después.

El schema actual:
```ts
ordenes: z.array(ordenSchema).min(1, 'Debe agregar al menos una orden')
```

---

## Decisiones

| Pregunta | Decisión |
|---|---|
| ¿UX para agregar órdenes? | Wizard de 2 pasos (ya existente) |
| ¿Origen de productos? | API real (`useGlobalCache`) |
| ¿Tipos de orden? | Fijos: Caja / Peso |
| ¿Enfoque de cambio? | Solo corregir el wizard page (Opción C) |

---

## Cambios

### 1. `src/schemas/pedidoClienteWizardSchema.ts`
Eliminar la restricción `.min(1)` del array de órdenes:

```ts
// Antes
ordenes: z.array(ordenSchema).min(1, 'Debe agregar al menos una orden')

// Después
ordenes: z.array(ordenSchema)
```

### 2. `src/components/PedidosCliente/PedidoClienteWizard.tsx`
Agregar botón "Omitir" en la sección de navegación cuando el paso actual es `ordenes`.

Layout de navegación en paso `ordenes`:
```
[← Anterior]                [Omitir]  [Siguiente →]
```

- "Omitir" llama a `nextStep()` directamente (array vacío es válido con el schema corregido)
- "Siguiente" mantiene el comportamiento actual

### 3. `src/components/PedidosCliente/ResumenPedidoCliente.tsx`
Verificar y ajustar el renderizado cuando `ordenes` es un array vacío:
- Mostrar mensaje informativo: "Sin órdenes — se pueden agregar después desde el detalle del pedido"
- No romper el layout ni mostrar una tabla vacía sin contexto

---

## Archivos sin cambio

- `CrearPedidoClienteModal.tsx` — modal del listado, fuera del alcance
- `usePedidoClienteWizard.ts` — el hook ya maneja array vacío correctamente en `crearPedidoCliente`
- `OrdenesPedidoCliente.tsx` — sin cambios
- `InformacionBasicaStep.tsx` — sin cambios

---

## Criterios de éxito

- El usuario puede avanzar del paso Órdenes al Resumen sin agregar ninguna orden (botón Omitir)
- El usuario puede agregar órdenes normalmente y el flujo funciona igual que antes
- El Resumen muestra correctamente el estado con 0 órdenes
- El pedido se crea con `ordenes: []` y la API lo acepta
- No hay regresiones en el flujo con órdenes
