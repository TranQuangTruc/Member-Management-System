import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../services/apiHelper";
import { toast } from "../utils/toast";

export interface BaseCategoryDto {
  code: string;
  name: string;
  description?: string | null;
}

export interface CategoryResourceOptions<
  TItem extends { id: string; code: string },
  TCreatePayload,
  TUpdatePayload = TCreatePayload,
> {
  resourceLabel: string;
  enabled?: boolean;
  list: (signal?: AbortSignal) => Promise<unknown[]>;
  mapItem: (raw: any, index: number) => TItem;
  create?: (payload: TCreatePayload) => Promise<unknown>;
  update?: (code: string, payload: TUpdatePayload) => Promise<unknown>;
  remove?: (code: string) => Promise<unknown>;
}

const extractErrorMessage = (err: unknown, fallback: string): string => {
  if (err && typeof err === "object") {
    const anyErr = err as {
      body?: { message?: string; title?: string };
      message?: string;
    };

    if (anyErr.body?.message) return anyErr.body.message;
    if (anyErr.body?.title) return anyErr.body.title;
  }

  return getErrorMessage(err, fallback);
};

export function useCategoryResource<
  TItem extends { id: string; code: string },
  TCreatePayload,
  TUpdatePayload = TCreatePayload,
>({
  resourceLabel,
  enabled = true,
  list,
  mapItem,
  create,
  update,
  remove,
}: CategoryResourceOptions<TItem, TCreatePayload, TUpdatePayload>) {
  const [items, setItems] = useState<TItem[]>([]);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [hasLoaded, setHasLoaded] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const reload = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);

      try {
        const rawList = await list(signal);
        if (signal?.aborted) return;

        const mapped = Array.isArray(rawList)
          ? rawList.map((item, idx) => mapItem(item, idx))
          : [];

        setItems(mapped);
        setHasLoaded(true);
      } catch (err) {
        if (signal?.aborted || (err as Error)?.name === "AbortError") return;

        const message = extractErrorMessage(
          err,
          `Không thể tải danh sách ${resourceLabel}. Vui lòng thử lại.`,
        );
        setItems([]);
        setError(message);
        toast.error(message);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [list, mapItem, resourceLabel],
  );

  useEffect(() => {
    if (!enabled || hasLoaded) return;

    const controller = new AbortController();
    void reload(controller.signal);
    return () => controller.abort();
  }, [enabled, hasLoaded, reload]);

  const createItem = useCallback(
    async (payload: TCreatePayload): Promise<boolean> => {
      if (!create) return false;
      setSubmitting(true);
      setActionError(null);

      try {
        await create(payload);
        await reload();
        toast.success(`Đã thêm ${resourceLabel} thành công.`);
        return true;
      } catch (err) {
        const message = extractErrorMessage(
          err,
          `Thêm ${resourceLabel} thất bại.`,
        );
        setActionError(message);
        toast.error(message);
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [create, reload, resourceLabel],
  );

  const updateItem = useCallback(
    async (code: string, payload: TUpdatePayload): Promise<boolean> => {
      if (!update) return false;
      setSubmitting(true);
      setActionError(null);

      try {
        await update(code, payload);
        await reload();
        toast.success(`Đã cập nhật ${resourceLabel} thành công.`);
        return true;
      } catch (err) {
        const message = extractErrorMessage(
          err,
          `Cập nhật ${resourceLabel} thất bại.`,
        );
        setActionError(message);
        toast.error(message);
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [update, reload, resourceLabel],
  );

  const deleteItem = useCallback(
    async (code: string): Promise<boolean> => {
      if (!remove) return false;
      setSubmitting(true);
      setActionError(null);

      try {
        await remove(code);
        await reload();
        toast.success(`Đã xóa ${resourceLabel} thành công.`);
        return true;
      } catch (err) {
        const message = extractErrorMessage(
          err,
          `Xóa ${resourceLabel} thất bại.`,
        );
        setActionError(message);
        toast.error(message);
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [remove, reload, resourceLabel],
  );

  const clearActionError = useCallback(() => setActionError(null), []);

  return {
    items,
    loading,
    error,
    actionError,
    clearActionError,
    submitting,
    reload,
    createItem,
    updateItem,
    deleteItem,
  };
}