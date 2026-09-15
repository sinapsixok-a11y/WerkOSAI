import { useCallback, useEffect, useState } from 'react';
import type { Cliente360Snapshot } from '../types/cliente360';
import { fetchCliente360Snapshot } from '../services/cliente360ApiService';

export interface UseCliente360SnapshotResult {
  snapshot: Cliente360Snapshot | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

export function useCliente360Snapshot(
  empresaId: string | null | undefined,
  clienteId: string | null | undefined,
): UseCliente360SnapshotResult {
  const [snapshot, setSnapshot] = useState<Cliente360Snapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!empresaId || !clienteId) {
      setSnapshot(null);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const nextSnapshot = await fetchCliente360Snapshot(empresaId, clienteId);
      setSnapshot(nextSnapshot);
    } catch (err) {
      setSnapshot(null);
      setError(err instanceof Error ? err.message : 'No se pudo cargar la ficha 360°');
    } finally {
      setLoading(false);
    }
  }, [empresaId, clienteId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { snapshot, loading, error, reload };
}
