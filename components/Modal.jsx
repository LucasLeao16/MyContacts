"use client";

import useAnimatedUnmount from "@/hooks/useAnimatedUnmount";

import Button from "./Button";
import ReactPortal from "./ReactPortal";

export default function Modal({
  danger = false,
  visible,
  isLoading = false,
  title,
  children,
  cancelLabel = "Cancelar",
  confirmLabel = "Confirmar",
  onCancel,
  onConfirm,
}) {
  const { shouldRender, handleAnimationEnd } = useAnimatedUnmount(visible);

  if (!shouldRender) {
    return null;
  }

  return (
    <ReactPortal containerId="modal-root">
      <div
        onAnimationEnd={handleAnimationEnd}
        className={`fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-[5px] ${
          visible ? "animate-fade-in" : "animate-fade-out"
        }`}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          className={`w-full max-w-[450px] rounded bg-white p-6 shadow-card ${
            visible ? "animate-scale-in" : "animate-scale-out"
          }`}
        >
          <h1
            id="modal-title"
            className={`text-[22px] font-bold ${danger ? "text-danger" : "text-gray-900"}`}
          >
            {title}
          </h1>

          <div className="mt-8">{children}</div>

          <footer className="mt-8 flex items-center justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="mr-6 cursor-pointer bg-transparent text-base text-gray-200 disabled:cursor-not-allowed"
            >
              {cancelLabel}
            </button>
            <Button danger={danger} onClick={onConfirm} isLoading={isLoading}>
              {confirmLabel}
            </Button>
          </footer>
        </div>
      </div>
    </ReactPortal>
  );
}
