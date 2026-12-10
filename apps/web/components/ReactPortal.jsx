"use client";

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

  // No servidor não existe document: o portal só é montado no navegador.
  if (!isClient) {
    return null;
  }
  return createPortal(children, getContainer(containerId));
}
