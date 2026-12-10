import { useCallback, useState } from "react";

/**
 * Lista em que a remoção de um item espera a animação de saída terminar.
 * renderList(renderItem) chama renderItem(item, { isLeaving, onAnimationEnd }).
 */
export default function useAnimatedList(initialValue = []) {
  const [items, setItems] = useState(initialValue);
  const [pendingRemovalItemsIds, setPendingRemovalItemsIds] = useState([]);

  const handleRemoveItem = useCallback((id) => {
    setPendingRemovalItemsIds((prevState) =>
      prevState.includes(id) ? prevState : [...prevState, id],
    );
  }, []);

  const handleAnimationEnd = useCallback((id) => {
    setItems((prevState) => prevState.filter((item) => item.id !== id));
    setPendingRemovalItemsIds((prevState) =>
      prevState.filter((itemId) => itemId !== id),
    );
  }, []);

  const renderList = useCallback(
    (renderItem) =>
      items.map((item) => {
        const isLeaving = pendingRemovalItemsIds.includes(item.id);
        return renderItem(item, {
          isLeaving,
          onAnimationEnd: isLeaving
            ? () => handleAnimationEnd(item.id)
            : undefined,
        });
      }),
    [items, pendingRemovalItemsIds, handleAnimationEnd],
  );

  return { items, setItems, handleRemoveItem, renderList };
}
