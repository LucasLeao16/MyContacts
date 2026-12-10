"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { Toaster as SonnerToaster } from "sonner";

import checkCircleIcon from "@/assets/icons/check-circle.svg";
import xCircleIcon from "@/assets/icons/x-circle.svg";

// Toasts do sonner com o visual do tema: use toast.success / toast.error de "sonner".
export default function Toaster() {
  return (
    <SonnerToaster
      position="bottom-center"
      offset={48}
      duration={5000}
      // Área de até 480px; cada toast ocupa só a largura do texto, centralizado.
      style={{ "--width": "480px" } as CSSProperties}
      icons={{
        success: <Image src={checkCircleIcon} alt="" />,
        error: <Image src={xCircleIcon} alt="" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "inset-x-0 mx-auto flex w-fit! items-center whitespace-nowrap justify-center gap-2 rounded bg-primary px-8 py-4 text-white shadow-toast font-sans",
          title: "font-bold",
          success: "bg-success",
          error: "bg-danger",
        },
      }}
    />
  );
}
