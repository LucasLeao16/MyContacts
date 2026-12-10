import { useCallback, useState } from "react";

/**
 * Mantém o elemento montado até a animação de saída terminar.
 * Use `shouldRender` para decidir se renderiza e passe `handleAnimationEnd`
 * no onAnimationEnd do elemento animado.
 */
export default function useAnimatedUnmount(visible) {
  const [shouldRender, setShouldRender] = useState(visible);

  // Ajuste de estado durante a renderização (padrão recomendado pelo React).
  if (visible && !shouldRender) {
    setShouldRender(true);
  }

  const handleAnimationEnd = useCallback(
    (event) => {
      // Ignora animações de filhos que borbulham até aqui.
      if (!visible && event.target === event.currentTarget) {
        setShouldRender(false);
      }
    },
    [visible],
  );

  return { shouldRender, handleAnimationEnd };
}
