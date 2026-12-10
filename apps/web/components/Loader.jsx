"use client";

import useAnimatedUnmount from "@/hooks/useAnimatedUnmount";

import ReactPortal from "./ReactPortal";
import Spinner from "./Spinner";

export default function Loader({ isLoading }) {
  const { shouldRender, handleAnimationEnd } = useAnimatedUnmount(isLoading);

  if (!shouldRender) {
    return null;
  }

  return (
    <ReactPortal containerId="loader-root">
      <div
        onAnimationEnd={handleAnimationEnd}
        className={`fixed inset-0 flex items-center justify-center bg-background/70 ${
          isLoading ? "animate-fade-in" : "animate-[fade-out_0.3s_forwards]"
        }`}
      >
        <Spinner size={90} />
      </div>
    </ReactPortal>
  );
}
