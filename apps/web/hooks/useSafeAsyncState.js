import { useCallback, useState } from "react";

import useIsMounted from "./useIsMounted";

/** useState cujo setter ignora atualizações depois que o componente desmonta. */
export default function useSafeAsyncState(initialState) {
  const [state, setState] = useState(initialState);
  const isMounted = useIsMounted();

  const setSafeAsyncState = useCallback(
    (data) => {
      if (isMounted()) {
        setState(data);
      }
    },
    [isMounted],
  );

  return [state, setSafeAsyncState];
}
