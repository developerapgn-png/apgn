"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

const STORAGE_KEY = "anupam-back-to-top-pos";
const DRAG_THRESHOLD = 6;

type Position = { x: number; y: number };

function clampPosition(x: number, y: number, width: number, height: number): Position {
  const maxX = Math.max(8, window.innerWidth - width - 8);
  const maxY = Math.max(8, window.innerHeight - height - 8);
  return {
    x: Math.min(Math.max(8, x), maxX),
    y: Math.min(Math.max(8, y), maxY),
  };
}

export default function BackToTop() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dragRef = useRef({
    active: false,
    moved: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 320);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) return;
      const parsed = JSON.parse(stored) as Position;
      if (typeof parsed?.x === "number" && typeof parsed?.y === "number") {
        const rect = buttonRef.current?.getBoundingClientRect();
        setPosition(clampPosition(parsed.x, parsed.y, rect?.width || 140, rect?.height || 44));
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    const onResize = () => {
      setPosition((current) => {
        if (!current) return current;
        const rect = buttonRef.current?.getBoundingClientRect();
        return clampPosition(current.x, current.y, rect?.width || 140, rect?.height || 44);
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const moveToTop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    dragRef.current = {
      active: true,
      moved: false,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: rect.left,
      originY: rect.top,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    drag.moved = true;
    const rect = event.currentTarget.getBoundingClientRect();
    setPosition(clampPosition(drag.originX + dx, drag.originY + dy, rect.width, rect.height));
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    drag.active = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (drag.moved) {
      const rect = event.currentTarget.getBoundingClientRect();
      const next = clampPosition(rect.left, rect.top, rect.width, rect.height);
      setPosition(next);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.setTimeout(() => {
        dragRef.current.moved = false;
      }, 50);
    }
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      className={["back-to-top btn btn-gold", visible ? "is-visible" : "", position ? "is-placed" : ""]
        .filter(Boolean)
        .join(" ")}
      style={position ? { left: position.x, top: position.y, right: "auto", bottom: "auto" } : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClick={(event) => {
        if (dragRef.current.moved) {
          event.preventDefault();
          dragRef.current.moved = false;
          return;
        }
        moveToTop();
      }}
      aria-label="Move to top. Drag to reposition."
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
      <span>Move to top</span>
    </button>
  );
}
