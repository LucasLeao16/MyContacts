import EventManager from "./EventManager";

export const toastEventManager = new EventManager();

/** Exibe um toast. type: "default" | "success" | "danger"; duration em ms (padrão 7000). */
export default function toast({ type, text, duration }) {
  toastEventManager.emit("addtoast", { type, text, duration });
}
