import { useCallback, useEffect, useRef, useState, type SetStateAction } from 'react';
import type { OnChangeFn, PaginationState } from '@tanstack/react-table';
import { logger } from '@/utils/logger';

const STORAGE_PREFIX = 'agrosmart:table-pagination:v1:';

const normalizePagination = (
  value: Partial<PaginationState> | null | undefined,
  fallback: PaginationState,
): PaginationState => {
  const pageIndex = value?.pageIndex;
  const pageSize = value?.pageSize;

  return {
    pageIndex: Number.isInteger(pageIndex) && typeof pageIndex === 'number' && pageIndex >= 0
      ? pageIndex
      : fallback.pageIndex,
    pageSize: Number.isInteger(pageSize) && typeof pageSize === 'number' && pageSize > 0
      ? pageSize
      : fallback.pageSize,
  };
};

export const usePersistedPagination = (
  key: string,
  defaultState: PaginationState = { pageIndex: 0, pageSize: 10 },
) => {
  const storageKey = `${STORAGE_PREFIX}${key}`;
  const normalizedDefault = normalizePagination(defaultState, { pageIndex: 0, pageSize: 10 });

  const [pagination, setPaginationState] = useState<PaginationState>(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      return stored
        ? normalizePagination(JSON.parse(stored), normalizedDefault)
        : normalizedDefault;
    } catch {
      logger.warn(`No se pudo cargar el paginado persistido para ${key}`);
      return normalizedDefault;
    }
  });

  const setPagination = useCallback<OnChangeFn<PaginationState>>((updater) => {
    setPaginationState((current) => {
      const next = typeof updater === 'function' ? updater(current) : updater;
      return normalizePagination(next, current);
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(pagination));
    } catch {
      logger.warn(`No se pudo guardar el paginado para ${key}`);
    }
  }, [key, pagination, storageKey]);

  return [pagination, setPagination] as const;
};

/**
 * Corrige el pageIndex persistido cuando queda fuera del rango disponible
 * (p. ej. se eliminaron registros desde otra sesión, o el valor guardado
 * nunca fue válido para esta tabla).
 *
 * Los hooks de carga de estas tablas inicializan sus datos en un arreglo
 * vacío y solo marcan `loading` en `true` después del montaje inicial (y,
 * en desarrollo, React vuelve a invocar los efectos de montaje una vez
 * más); por eso no basta con ignorar la primera evaluación del efecto:
 * `pageCount` seguiría reflejando el arreglo vacío inicial y no el total
 * real. En cambio, se exige haber observado una transición real de carga
 * (`loading` en `true` y luego en `false`) antes de confiar en `pageCount`
 * y corregir `pageIndex` si quedó fuera de rango.
 */
export const useClampPagination = (
  pagination: PaginationState,
  setPagination: OnChangeFn<PaginationState>,
  pageCount: number,
  loading: boolean,
) => {
  const hasLoadedOnce = useRef(false);

  useEffect(() => {
    if (loading) {
      hasLoadedOnce.current = true;
      return;
    }
    if (!hasLoadedOnce.current) return;

    const maxIndex = Math.max(pageCount - 1, 0);
    if (pagination.pageIndex > maxIndex) {
      setPagination((current) => ({ ...current, pageIndex: maxIndex }));
    }
  }, [loading, pageCount, pagination.pageIndex, setPagination]);
};

/**
 * Reinicia la página a 0 cuando cambia un filtro o búsqueda (p. ej.
 * `columnFilters`), sin afectar la carga inicial. A diferencia de un
 * `useEffect` con arreglo de dependencias, compara el valor manualmente en
 * cada render: así el mismo hook sirve para vigilar varias señales
 * distintas (filtros de columna, texto de búsqueda, etc.) con llamadas
 * separadas, sin depender del análisis estático de dependencias de eslint.
 *
 * Se necesita además de `autoResetPageIndex: false` en la tabla: TanStack
 * resetea la página también cuando cambian los datos (p. ej. al terminar
 * de cargar), lo que pisaría el pageIndex persistido en cada recarga. Con
 * `autoResetPageIndex: false` el reinicio pasa a depender solo de esta
 * señal explícita (filtros/búsqueda), que es la que realmente lo amerita.
 */
export const useResetPageOnChange = (
  setPagination: OnChangeFn<PaginationState>,
  value: unknown,
) => {
  const isFirstRun = useRef(true);
  const previous = useRef(value);

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      previous.current = value;
      return;
    }
    if (!Object.is(previous.current, value)) {
      previous.current = value;
      setPagination((current) => (
        current.pageIndex === 0 ? current : { ...current, pageIndex: 0 }
      ));
    }
  });
};

export const usePersistedPageNumber = (
  key: string,
  defaultPageSize = 10,
) => {
  const [pagination, setPagination] = usePersistedPagination(key, {
    pageIndex: 0,
    pageSize: defaultPageSize,
  });

  const setCurrentPage = useCallback((updater: SetStateAction<number>) => {
    setPagination((current) => {
      const currentPage = current.pageIndex + 1;
      const nextPage = typeof updater === 'function' ? updater(currentPage) : updater;
      return { ...current, pageIndex: Math.max(0, Math.trunc(nextPage) - 1) };
    });
  }, [setPagination]);

  const setPageSize = useCallback((updater: SetStateAction<number>) => {
    setPagination((current) => {
      const nextPageSize = typeof updater === 'function' ? updater(current.pageSize) : updater;
      return {
        pageIndex: 0,
        pageSize: Number.isInteger(nextPageSize) && nextPageSize > 0
          ? nextPageSize
          : current.pageSize,
      };
    });
  }, [setPagination]);

  return {
    currentPage: pagination.pageIndex + 1,
    pageSize: pagination.pageSize,
    setCurrentPage,
    setPageSize,
  };
};
