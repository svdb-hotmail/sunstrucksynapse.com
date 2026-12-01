import { useRef, useState } from "react";
import type { QueueEntry } from "~/types/catalogue";
import { ListenerIcon } from "~/design-system/ListenerIcon";

interface QueueProps {
  entries: QueueEntry[];
  onClear: () => void;
  onRemove: (itemId: string) => void;
  onMove?: (itemId: string, direction: -1 | 1) => void;
  onReorder?: (itemId: string, targetItemId: string) => void;
  onPlayNow?: (itemId: string) => void;
  currentEntry?: QueueEntry | null;
  isPlaying?: boolean;
}

export function Queue({
  entries,
  onClear,
  onRemove,
  onMove,
  onReorder,
  onPlayNow,
  currentEntry,
  isPlaying,
}: QueueProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const dragging = useRef<{
    id: string;
    startY: number;
    deltaY: number;
    targetId: string | null;
    overCurrent: boolean;
  } | null>(null);
  const [dragVisual, setDragVisual] = useState<{
    id: string;
    deltaY: number;
    targetId: string | null;
    overCurrent: boolean;
  } | null>(null);
  const rows = currentEntry ? [currentEntry, ...entries] : entries;
  return (
    <section className="queue">
      <div className="queue-head">
        <h2>Queue</h2>
        <button
          type="button"
          onClick={onClear}
          disabled={entries.length === 0 && !currentEntry}
          aria-label={currentEntry ? "Clear queue and stop playback" : "Clear all queued tracks"}
        >
          Clear all
        </button>
      </div>
      {rows.length > 0 ? (
        <ol ref={listRef}>
          {rows.map((entry, index) => {
            const isCurrent = Boolean(currentEntry && index === 0);
            return (
              <li
                key={isCurrent ? `current-${entry.itemId}` : entry.itemId}
                data-current={isCurrent || undefined}
                data-queue-id={isCurrent ? undefined : entry.itemId}
                data-dragging={dragVisual?.id === entry.itemId || undefined}
                data-drop-target={
                  (isCurrent ? dragVisual?.overCurrent : dragVisual?.targetId === entry.itemId) ||
                  undefined
                }
                style={
                  dragVisual?.id === entry.itemId
                    ? { transform: `translateY(${dragVisual.deltaY}px)` }
                    : undefined
                }
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div className="queue-entry">
                  {onMove && !isCurrent ? (
                    <button
                      type="button"
                      className="queue-drag"
                      aria-label={`Drag ${entry.title} to reorder; use arrow keys to move it${currentEntry && onPlayNow ? ", or press Enter to play now" : ""}`}
                      onPointerDown={(event) => {
                        dragging.current = {
                          id: entry.itemId,
                          startY: event.clientY,
                          deltaY: 0,
                          targetId: null,
                          overCurrent: false,
                        };
                        setDragVisual(dragging.current);
                        event.currentTarget.setPointerCapture(event.pointerId);
                      }}
                      onPointerMove={(event) => {
                        const drag = dragging.current;
                        if (drag?.id !== entry.itemId) return;
                        const deltaY = event.clientY - drag.startY;
                        const currentRow =
                          onPlayNow && listRef.current?.querySelector('li[data-current="true"]');
                        const bounds = currentRow ? currentRow.getBoundingClientRect() : null;
                        const overCurrent = Boolean(
                          bounds &&
                            Math.abs(deltaY) > 8 &&
                            event.clientX >= bounds.left &&
                            event.clientX <= bounds.right &&
                            event.clientY >= bounds.top &&
                            event.clientY <= bounds.bottom,
                        );
                        const candidates = Array.from(
                          listRef.current?.querySelectorAll<HTMLElement>("li[data-queue-id]") ?? [],
                        ).filter(
                          (row) =>
                            row.dataset.queueId !== entry.itemId &&
                            entries.some((queued) => queued.itemId === row.dataset.queueId),
                        );
                        const closest = candidates.reduce<HTMLElement | null>((best, row) => {
                          const center =
                            row.getBoundingClientRect().top +
                            row.getBoundingClientRect().height / 2;
                          if (!best) return row;
                          const bestCenter =
                            best.getBoundingClientRect().top +
                            best.getBoundingClientRect().height / 2;
                          return Math.abs(center - event.clientY) <
                            Math.abs(bestCenter - event.clientY)
                            ? row
                            : best;
                        }, null);
                        const targetId =
                          !overCurrent && Math.abs(deltaY) > 8
                            ? (closest?.dataset.queueId ?? null)
                            : null;
                        dragging.current = { ...drag, deltaY, targetId, overCurrent };
                        setDragVisual(dragging.current);
                      }}
                      onPointerUp={() => {
                        const drag = dragging.current;
                        dragging.current = null;
                        setDragVisual(null);
                        if (drag?.overCurrent) onPlayNow?.(entry.itemId);
                        else if (drag?.targetId) onReorder?.(entry.itemId, drag.targetId);
                      }}
                      onPointerCancel={() => {
                        dragging.current = null;
                        setDragVisual(null);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                          event.preventDefault();
                          onMove(entry.itemId, event.key === "ArrowUp" ? -1 : 1);
                        }
                        if (
                          currentEntry &&
                          onPlayNow &&
                          (event.key === "Enter" || event.key === " ")
                        ) {
                          event.preventDefault();
                          if (!event.repeat) onPlayNow(entry.itemId);
                        }
                      }}
                    >
                      <span aria-hidden="true">⠿</span>
                    </button>
                  ) : (
                    <span className="queue-drag-spacer" aria-hidden="true" />
                  )}
                  <div className="queue-track-info">
                    {isCurrent ? (
                      <span className="queue-playing-label">
                        {dragVisual?.overCurrent
                          ? "Drop to play now"
                          : isPlaying
                            ? "Now playing"
                            : "Paused"}
                      </span>
                    ) : null}
                    <strong>{entry.title}</strong>
                    <em>{entry.subtitle}</em>
                  </div>
                  {!isCurrent ? (
                    <button
                      type="button"
                      className="queue-remove"
                      aria-label={`Remove ${entry.title} from queue`}
                      onClick={() => onRemove(entry.itemId)}
                    >
                      <ListenerIcon name="minus-circle" size={22} />
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      ) : null}
    </section>
  );
}
