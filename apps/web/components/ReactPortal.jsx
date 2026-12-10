"use client";

import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

import useIsClient from "@/hooks/useIsClient";

function getContainer(containerId) {
  let container = document.getElementById(containerId);
  if (!container) {
    container = document.createElement("div");
    container.setAttribute("id", containerId);
    document.body.appendChild(container);
  }
  return container;
}

export default function ReactPortal({ containerId = "portal-root", children }) {
  const isClient = useIsClient();
  const wrapperRef = useRef(null);

  // Com Cache Components, o Next oculta páginas inativas com <Activity> em vez de
  // desmontá-las. O React esconde o DOM da página, mas não o conteúdo de portais,
  // que vive em outro ponto do <body>. Ao ocultar, o Activity executa as limpezas
  // dos efeitos: aproveitamos para esconder o portal e reexibi-lo ao voltar.
  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) {
      return undefined;
    }
    wrapper.style.display = "";
    return () => {
      wrapper.style.display = "none";
    };
  }, [isClient]);

  // No servidor não existe document: o portal só é montado no navegador.
  if (!isClient) {
    return null;
  }
  return createPortal(
    <div ref={wrapperRef}>{children}</div>,
    getContainer(containerId),
  );
}
