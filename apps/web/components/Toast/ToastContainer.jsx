"use client";

import { useEffect } from "react";

import useAnimatedList from "@/hooks/useAnimatedList";
import { toastEventManager } from "@/lib/toast";

import ToastMessage from "./ToastMessage";

export default function ToastContainer() {
  const { setItems, handleRemoveItem, renderList } = useAnimatedList();

  useEffect(() => {
    function handleAddToast({ type, text, duration }) {
      setItems((prevState) => [
        ...prevState,
        { id: crypto.randomUUID(), type, text, duration },
      ]);
    }

    toastEventManager.on("addtoast", handleAddToast);
    return () => {
      toastEventManager.removeListener("addtoast", handleAddToast);
    };
  }, [setItems]);

  return (
    <div
      aria-live="polite"
      className="fixed bottom-12 left-1/2 z-[2] flex -translate-x-1/2 flex-col gap-3"
    >
      {renderList((message, { isLeaving, onAnimationEnd }) => (
        <ToastMessage
          key={message.id}
          message={message}
          onRemoveMessage={handleRemoveItem}
          isLeaving={isLeaving}
          onAnimationEnd={onAnimationEnd}
        />
      ))}
    </div>
  );
}
