"use client";

import { type PointerEvent, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface ScratchSurfaceProps {
  /** Runs once, on the first touch. */
  onStart: () => void;
  /** Runs once, when enough has been scratched away. */
  onScratched: () => void;
  isCleared: boolean;
}

const BRUSH_PX = 44;
/** Share of the foil that has to go before the rest disappears by itself. */
const ENOUGH = 0.4;
/** Looking at every 16th pixel is plenty for a rough share. */
const SAMPLE_STEP = 16;

/**
 * The foil on top of a prize, scratched away with a finger or mouse. Decorative for assistive technology: the dialog
 * always has a Reveal button that does the same.
 */
export default function ScratchSurface({ onStart, onScratched, isCleared }: ScratchSurfaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const hasStarted = useRef(false);
  const isDone = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !context) return;
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = width;
    canvas.height = height;

    // Canvas can't use CSS variables, so read the theme's colours.
    const styles = getComputedStyle(canvas);
    const foil = context.createLinearGradient(0, 0, width, height);
    foil.addColorStop(0, styles.getPropertyValue("--color-primary-container"));
    foil.addColorStop(1, styles.getPropertyValue("--color-primary"));
    context.fillStyle = foil;
    context.fillRect(0, 0, width, height);

    context.fillStyle = styles.getPropertyValue("--color-on-primary");
    context.globalAlpha = 0.25;
    for (let y = 18; y < height; y += 36) {
      for (let x = (y / 36) % 2 < 1 ? 18 : 36; x < width; x += 36) {
        context.beginPath();
        context.arc(x, y, 3, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.globalAlpha = 1;
  }, []);

  const getShareScratched = (context: CanvasRenderingContext2D, { width, height }: HTMLCanvasElement) => {
    const { data } = context.getImageData(0, 0, width, height);
    let clear = 0;
    let seen = 0;
    for (let alpha = 3; alpha < data.length; alpha += 4 * SAMPLE_STEP) {
      seen += 1;
      if (data[alpha] === 0) clear += 1;
    }
    return clear / seen;
  };

  const scratch = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !lastPoint.current) return;
    const bounds = canvas.getBoundingClientRect();
    const point = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };

    context.globalCompositeOperation = "destination-out";
    context.lineWidth = BRUSH_PX;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(lastPoint.current.x, lastPoint.current.y);
    context.lineTo(point.x, point.y);
    context.stroke();
    lastPoint.current = point;
  };

  const handleDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    lastPoint.current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    scratch(event);
    if (hasStarted.current) return;
    hasStarted.current = true;
    onStart();
  };

  const handleUp = () => {
    lastPoint.current = null;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || isDone.current || getShareScratched(context, canvas) < ENOUGH) return;
    isDone.current = true;
    onScratched();
  };

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      onPointerDown={handleDown}
      onPointerMove={scratch}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      className={cn(
        "absolute inset-0 h-full w-full cursor-grab touch-none transition-opacity duration-500 motion-reduce:transition-none",
        isCleared && "pointer-events-none opacity-0",
      )}
    />
  );
}
