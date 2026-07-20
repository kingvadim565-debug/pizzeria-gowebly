import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * `false` podczas SSR i pierwszego renderu, `true` po hydracji.
 * Pozwala bezpiecznie renderować stan z localStorage (koszyk).
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}
