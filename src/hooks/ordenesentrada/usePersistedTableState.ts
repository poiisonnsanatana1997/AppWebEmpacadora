import { useState, useEffect, useCallback, useRef } from 'react';
import { logger } from '@/utils/logger';
import {
  SortingState,
  ColumnFiltersState,
  RowSelectionState,
  VisibilityState,
  PaginationState
} from '@tanstack/react-table';

interface PersistedTableState {
  sorting: SortingState;
  columnFilters: ColumnFiltersState;
  rowSelection: RowSelectionState;
  columnVisibility: VisibilityState;
  pagination: PaginationState;
  fechaFilterValue: string;
}

interface UsePersistedTableStateProps {
  key: string; // Clave única para identificar la tabla en localStorage
  defaultState?: Partial<PersistedTableState>;
}

const DEFAULT_STATE: PersistedTableState = {
  sorting: [],
  columnFilters: [],
  rowSelection: {},
  columnVisibility: {},
  pagination: { pageIndex: 0, pageSize: 10 },
  fechaFilterValue: "all"
};

const VERSION = 'v1';

/**
 * Hook personalizado para persistir el estado de una tabla en localStorage
 * Mantiene los filtros, ordenamiento, paginación y visibilidad de columnas
 * entre navegaciones y recargas de página
 */
export const usePersistedTableState = ({
  key,
  defaultState = {}
}: UsePersistedTableStateProps) => {
  const storageKey = `table-state-${VERSION}-${key}`;
  const defaultStateRef = useRef(defaultState);

  // Leer localStorage UNA sola vez durante la inicialización
  const [_initialState] = useState<PersistedTableState>(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        return { ...DEFAULT_STATE, ...defaultStateRef.current, ...parsed };
      }
    } catch {
      logger.warn(`Error al cargar estado persistido para ${key}`);
    }
    return { ...DEFAULT_STATE, ...defaultStateRef.current };
  });

  // Estados de la tabla inicializados desde _initialState (1 lectura de localStorage total)
  const [sorting, setSorting] = useState<SortingState>(_initialState.sorting);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(_initialState.columnFilters);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>(_initialState.rowSelection);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(_initialState.columnVisibility);
  const [pagination, setPagination] = useState<PaginationState>(_initialState.pagination);
  const [fechaFilterValue, setFechaFilterValue] = useState<string>(_initialState.fechaFilterValue);

  // Función para guardar el estado en localStorage
  const saveState = useCallback((state: PersistedTableState) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      logger.warn(`Error al guardar estado persistido para ${key}`);
    }
  }, [storageKey, key]);

  // Función estable para cargar el estado desde localStorage
  const loadPersistedState = useCallback((): PersistedTableState => {
    try {
      const stored = localStorage.getItem(`table-state-${VERSION}-${key}`);
      if (stored) {
        return { ...DEFAULT_STATE, ...defaultStateRef.current, ...JSON.parse(stored) };
      }
    } catch {}
    return { ...DEFAULT_STATE, ...defaultStateRef.current };
  }, [key]); // deps: solo key (string primitivo), defaultState via ref

  // Referencia para el debounce del guardado
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Efecto único para persistir todos los cambios con debounce de 300ms
  useEffect(() => {
    const state: PersistedTableState = {
      sorting,
      columnFilters,
      rowSelection,
      columnVisibility,
      pagination,
      fechaFilterValue
    };
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => saveState(state), 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [sorting, columnFilters, rowSelection, columnVisibility, pagination, fechaFilterValue, saveState]);

  // Función para limpiar todo el estado persistido
  const clearPersistedState = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);

      const resetState = {
        ...DEFAULT_STATE,
        ...defaultStateRef.current
      };

      setSorting(resetState.sorting);
      setColumnFilters(resetState.columnFilters);
      setRowSelection(resetState.rowSelection);
      setColumnVisibility(resetState.columnVisibility);
      setPagination(resetState.pagination);
      setFechaFilterValue(resetState.fechaFilterValue);
    } catch {
      logger.warn(`Error al limpiar estado persistido para ${key}`);
    }
  }, [storageKey, key]);

  // Función para resetear solo los filtros (simplificada, sin necesidad de loadPersistedState)
  const clearFilters = useCallback(() => {
    setColumnFilters([]);
    setFechaFilterValue("all");
  }, []);

  // Función para obtener el estado actual completo
  const getCurrentState = useCallback((): PersistedTableState => ({
    sorting,
    columnFilters,
    rowSelection,
    columnVisibility,
    pagination,
    fechaFilterValue
  }), [sorting, columnFilters, rowSelection, columnVisibility, pagination, fechaFilterValue]);

  return {
    // Estados
    sorting,
    setSorting,
    columnFilters,
    setColumnFilters,
    rowSelection,
    setRowSelection,
    columnVisibility,
    setColumnVisibility,
    pagination,
    setPagination,
    fechaFilterValue,
    setFechaFilterValue,

    // Utilidades
    clearPersistedState,
    clearFilters,
    getCurrentState,
    loadPersistedState
  };
};
