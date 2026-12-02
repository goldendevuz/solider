"use client";

import { useEffect, useState } from "react";
import type { ModelCatalog } from "@/lib/ai/model-catalog";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; catalog: ModelCatalog };

let cached: ModelCatalog | null = null;
let inflight: Promise<ModelCatalog> | null = null;

const load = (): Promise<ModelCatalog> => {
  inflight ??= fetch("/api/models")
    .then((response) => {
      if (!response.ok) throw new Error(`models ${response.status}`);
      return response.json() as Promise<ModelCatalog>;
    })
    .then((catalog) => {
      // Kutilmagan javob shakli (masalan, xato sahifa) tanlagichni sindirmasin.
      if (
        !catalog ||
        !Array.isArray(catalog.entries) ||
        !Array.isArray(catalog.fallbackProviders)
      ) {
        throw new Error("models: unexpected response");
      }
      cached = catalog;
      return catalog;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
};

/** Haqiqiy model katalogini bir marta yuklaydi va sessiya davomida eslab qoladi. */
export function useModelCatalog(): State {
  const [state, setState] = useState<State>(
    cached ? { status: "ready", catalog: cached } : { status: "loading" },
  );

  useEffect(() => {
    if (cached) return;
    let alive = true;
    load()
      .then((catalog) => alive && setState({ status: "ready", catalog }))
      .catch(() => alive && setState({ status: "error" }));
    return () => {
      alive = false;
    };
  }, []);

  return state;
}
