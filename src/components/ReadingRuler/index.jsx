import { useEffect, useImperativeHandle, useRef, useState } from "react";
import "./readingRuler.css";

export { default as ReadingRulerToggle } from "./ReadingRulerToggle";
export { default as ReadingRulerLineButtons } from "./LineButtons";

export const HANDLE_HEIGHT = 16;

function getMaxTop(container) {
  const height = container?.getBoundingClientRect().height ?? 0;
  return Math.max(0, height - HANDLE_HEIGHT);
}


function getPaddingTop(container) {
  if (!container) return 0;
  return parseFloat(window.getComputedStyle(container).paddingTop) || 0;
}

function clamp(value, max) {
  return Math.min(max, Math.max(0, value));
}

function lineTop(line, paddingTop, lineHeight) {
  return line <= 0 ? 0 : paddingTop + line * lineHeight;
}

function nearestLine(top, paddingTop, lineHeight) {
  return Math.max(0, Math.round((top - paddingTop) / lineHeight));
}

export default function ReadingRuler({ lineHeight = 29, baseColour, snapToLine = false, ref }) {
  const rulerRef = useRef(null);
  const dragRef = useRef(null);

  const [top, setTop] = useState(0);
  const [maxTop, setMaxTop] = useState(0);
  const [paddingTop, setPaddingTop] = useState(0);

  function getContainer() {
    return rulerRef.current?.parentElement ?? null;
  }

  function snap(value, max, padding) {
    const lastLine = Math.max(0, Math.floor((max - padding) / lineHeight));
    const line = Math.min(lastLine, nearestLine(value, padding, lineHeight));
    return lineTop(line, padding, lineHeight);
  }

  const shownTop = snapToLine ? snap(top, maxTop, paddingTop) : top;

  function moveTo(value) {
    const container = getContainer();
    const max = getMaxTop(container);
    setMaxTop(max);
    setPaddingTop(getPaddingTop(container));
    setTop(clamp(value, max));
  }

  function moveByLines(lines) {
    const container = getContainer();
    const padding = getPaddingTop(container);

    if (snapToLine) {
      const current = nearestLine(shownTop, padding, lineHeight);
      const max = getMaxTop(container);
      moveTo(snap(lineTop(current + lines, padding, lineHeight), max, padding));
    } else {
      moveTo(shownTop + lines * lineHeight);
    }
  }

  useImperativeHandle(ref, () => ({
    nextLine: () => moveByLines(1),
    previousLine: () => moveByLines(-1),
  }));

  function dragTo(clientY) {
    const container = getContainer();
    if (!dragRef.current || !container) return;

    dragRef.current.lastClientY = clientY;
    const containerTop = container.getBoundingClientRect().top;
    moveTo(clientY - containerTop - dragRef.current.grabOffset);
  }

  function handlePointerDown(e) {
    const container = getContainer();
    if (!container) return;

    e.preventDefault();
    e.currentTarget.focus();
    e.currentTarget.setPointerCapture?.(e.pointerId);

    const containerTop = container.getBoundingClientRect().top;
    dragRef.current = {
      grabOffset: e.clientY - containerTop - shownTop,
      lastClientY: e.clientY,
    };
  }

  function handlePointerMove(e) {
    dragTo(e.clientY);
  }

  function handlePointerUp(e) {
    dragRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);

    setTop(shownTop);
  }

  function handleKeyDown(e) {
    const actions = {
      ArrowDown: () => moveByLines(1),
      ArrowUp: () => moveByLines(-1),
      PageDown: () => moveByLines(5),
      PageUp: () => moveByLines(-5),
      Home: () => moveTo(0),
      End: () => moveTo(Infinity),
    };

    if (e.key in actions) {
      e.preventDefault();
      actions[e.key]();
    }
  }

  useEffect(() => {
    function handleScroll() {
      if (dragRef.current) dragTo(dragRef.current.lastClientY);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  });


  useEffect(() => {
    const container = rulerRef.current?.parentElement;
    if (!container || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      const max = getMaxTop(container);
      setMaxTop(max);
      setPaddingTop(getPaddingTop(container));
      setTop((current) => clamp(current, max));
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const percentRevealed = maxTop > 0 ? Math.round((shownTop / maxTop) * 100) : 0;

  return (
    <div
      ref={rulerRef}
      className="reading-ruler"
      data-testid="reading-ruler"
      style={{ top: `${shownTop}px`, "--reading-ruler-base": baseColour }}
    >
      <div
        className="reading-ruler-handle"
        role="slider"
        tabIndex={0}
        aria-label="Reading ruler: drag down to reveal text"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentRevealed}
        aria-valuetext={`${percentRevealed}% of the text revealed`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        <span className="reading-ruler-grip" aria-hidden="true" />
      </div>
    </div>
  );
}
