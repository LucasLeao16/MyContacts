"use client";

import Image from "next/image";
import { memo, useEffect } from "react";

import checkCircleIcon from "@/assets/icons/check-circle.svg";
import xCircleIcon from "@/assets/icons/x-circle.svg";

const variants = {
  default: "bg-primary",
  success: "bg-success",
  danger: "bg-danger",
};

function ToastMessage({ message, onRemoveMessage, isLeaving, onAnimationEnd }) {
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onRemoveMessage(message.id);
    }, message.duration || 7000);

    return () => clearTimeout(timeoutId);
  }, [message, onRemoveMessage]);

  return (
    <button
      type="button"
      onClick={() => onRemoveMessage(message.id)}
      onAnimationEnd={onAnimationEnd}
      className={`flex cursor-pointer items-center justify-center rounded px-8 py-4 text-white shadow-toast ${
        variants[message.type] ?? variants.default
      } ${isLeaving ? "animate-message-out" : "animate-message-in"}`}
    >
      {message.type === "danger" && (
        <Image src={xCircleIcon} alt="" className="mr-2" />
      )}
      {message.type === "success" && (
        <Image src={checkCircleIcon} alt="" className="mr-2" />
      )}
      <strong>{message.text}</strong>
    </button>
  );
}

export default memo(ToastMessage);
