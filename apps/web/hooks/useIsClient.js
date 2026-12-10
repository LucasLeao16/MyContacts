import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** false no servidor e na hidratação; true depois, no navegador. */
export default function useIsClient() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
