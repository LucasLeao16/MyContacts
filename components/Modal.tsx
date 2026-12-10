"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { useRef, type ReactNode } from "react";

import Button from "./Button";

// Diálogo de confirmação com Radix: foco preso no diálogo, Esc fecha e o foco
// volta para o botão que o abriu. As animações de saída usam data-state.
type ModalProps = {
  danger?: boolean;
  visible: boolean;
  isLoading?: boolean;
  title: string;
  children: ReactNode;
  cancelLabel?: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
};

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
}: ModalProps) {
  // Sem AlertDialog.Trigger (o modal é controlado por estado), o Radix não sabe
  // para onde devolver o foco: guarda o elemento focado ao abrir.
  const returnFocusRef = useRef<HTMLElement | null>(null);

  function handleOpenChange(open: boolean) {
    if (!open && !isLoading) {
      onCancel();
    }
  }

  return (
    <AlertDialog.Root open={visible} onOpenChange={handleOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-[5px] data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
        <AlertDialog.Content
          onEscapeKeyDown={(event) => {
            if (isLoading) {
              event.preventDefault();
            }
          }}
          onOpenAutoFocus={() => {
            returnFocusRef.current =
              document.activeElement as HTMLElement | null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (returnFocusRef.current?.isConnected) {
              returnFocusRef.current.focus();
            }
          }}
          className="fixed top-1/2 left-1/2 w-[calc(100%-2rem)] max-w-[450px] -translate-1/2 rounded bg-white p-6 shadow-card data-[state=closed]:animate-scale-out data-[state=open]:animate-scale-in"
        >
          <AlertDialog.Title
            className={`text-[22px] font-bold ${danger ? "text-danger" : "text-gray-900"}`}
          >
            {title}
          </AlertDialog.Title>

          <AlertDialog.Description asChild>
            <div className="mt-8">{children}</div>
          </AlertDialog.Description>

          <footer className="mt-8 flex items-center justify-end">
            <AlertDialog.Cancel
              disabled={isLoading}
              className="mr-6 cursor-pointer bg-transparent text-base text-gray-200 disabled:cursor-not-allowed"
            >
              {cancelLabel}
            </AlertDialog.Cancel>
            {/* Não usa AlertDialog.Action: o diálogo só fecha quando a exclusão termina. */}
            <Button danger={danger} onClick={onConfirm} isLoading={isLoading}>
              {confirmLabel}
            </Button>
          </footer>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
