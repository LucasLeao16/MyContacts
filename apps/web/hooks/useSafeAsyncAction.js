import { useCallback } from "react";

import useIsMounted from "./useIsMounted";

/** Executa o callback só se o componente ainda estiver montado. */
export default function useSafeAsyncAction() {
  const isMounted = useIsMounted();

  return useCallback(
    (callback) => {
      if (isMounted()) {
        callback();
      }
    },
    [isMounted],
  );
}
