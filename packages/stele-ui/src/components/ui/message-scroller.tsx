import {
  createSignal,
  onCleanup,
  onMount,
  Show,
  splitProps,
  type ComponentProps,
  type JSX,
} from "solid-js";
import { ArrowDown } from "lucide-solid";
import { cn } from "../../lib/cn";
import { Button } from "./button";

/** The scroller is hanging on the area, not the root: the root is not hidden. */
export type MessageScrollerScrollHandler = (
  event: Event & { currentTarget: HTMLDivElement; target: Element },
) => void;

export type MessageScrollerProps = Omit<ComponentProps<"div">, "onScroll"> & {
  /** The contents of the tape: `Message`, `Marker`, `Trace`. */
  children?: JSX.Element;
  /**
   * New messages while user reads history
   * Considers the new messages themselves, by the node added to the tape.
   */
  newMessageCount?: number;
  /** Generated: area `aria-busy`. */
  busy?: boolean;
  /** Uploading: Called when approaching the upper boundary. */
  onLoadMore?: () => void | Promise<void>;
  /** How close to the bottom is the bottom user. */
  stickThreshold?: number;
  /** The threshold for the activation of the history load from the upper limit. */
  loadMoreThreshold?: number;
  /** Signature of the return button to the latest reports. */
  scrollButtonLabel?: string;
  /** Rolling areas: background, rounding, retreats. */
  viewportClass?: string;
  /** Swing area: The external processor is called after internal logic. */
  onScroll?: MessageScrollerScrollHandler;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** The scroll area should be achievable from the keyboard — default `0`. */
  tabIndex?: number;
};

/**
 * The message tape with the “adhesion“ to the bottom.
 *
 * Auto scroll only goes on when the user is already downstairs: if it is
 * I went to read history, the tape doesn’t move, and I’m saving up a new message counter and
 * shows the return button. Uploading history saves the reading point:
 * the height of added content added to `scrollTop`.
 *
 * @example
 * ```tsx
 * <MessageScroller busy={generating} onLoadMore={loadOlder} class="h-[32rem]">
 *   <Message role="assistant">Hey</Message>
 * </MessageScroller>
 * ```
 */
export function MessageScroller(props: MessageScrollerProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "children",
    "newMessageCount",
    "busy",
    "onLoadMore",
    "stickThreshold",
    "loadMoreThreshold",
    "scrollButtonLabel",
    "viewportClass",
    "onScroll",
    "aria-label",
    "aria-labelledby",
    "tabIndex",
  ]);

  let viewport: HTMLDivElement | undefined;
  let content: HTMLDivElement | undefined;

  const [atBottom, setAtBottom] = createSignal(true);
  const [ownCount, setOwnCount] = createSignal(0);
  const [loading, setLoading] = createSignal(false);

  /**
   * The user has gone to read history. One distance to the bottom is not enough:
   * The answer is word-printed, the tape grows and the distance goes back to the
   * The threshold is then the motorclip brings the person down, although it’s not that
   * So the “coax“ is turned off by conscious movement up and
   * only back on at the bottom.
   */
  let scrolledAway = false;

  /** The reading point before the story is inserted: you need it back to square one. */
  let anchor: { scrollHeight: number; scrollTop: number } | null = null;

  const stickThreshold = () => local.stickThreshold ?? 24;
  const loadMoreThreshold = () => local.loadMoreThreshold ?? 64;
  const newCount = () => local.newMessageCount ?? ownCount();

  const scrollToBottom = (behavior: ScrollBehavior = "auto") => {
    const element = viewport;
    if (!element) return;
    // jsdom and old engines don’t know scrollto, write scrolltop directly.
    if (behavior === "smooth" && typeof element.scrollTo === "function") {
      element.scrollTo({ top: element.scrollHeight, behavior });
      return;
    }
    element.scrollTop = element.scrollHeight;
  };

  /** Can we catch up with the bottom? Only if the man hasn’t left the story by hand. */
  const shouldFollow = () => !scrolledAway && atBottom();

  const loadMore = async () => {
    const load = local.onLoadMore;
    const element = viewport;
    if (!load || loading() || !element) return;
    anchor = { scrollHeight: element.scrollHeight, scrollTop: element.scrollTop };
    setLoading(true);
    try {
      await load();
    } finally {
      setLoading(false);
    }
  };

  const handleScroll: MessageScrollerScrollHandler = (event) => {
    const element = event.currentTarget;
    const distance = element.scrollHeight - element.scrollTop - element.clientHeight;
    const bottom = distance <= stickThreshold();
    setAtBottom(bottom);
    if (bottom) {
      scrolledAway = false;
      setOwnCount(0);
    } else {
      scrolledAway = true;
      if (element.scrollTop <= loadMoreThreshold()) void loadMore();
    }
    local.onScroll?.(event);
  };

  /** The intention is more important than arithmetic: the wheel and the keys are up and up and up and the tracking. */
  const markScrolledAway = (event: Event) => {
    if (event instanceof WheelEvent && event.deltaY >= 0) return;
    if (event.type === "keydown") {
      const key = (event as KeyboardEvent).key;
      if (!["ArrowUp", "PageUp", "Home"].includes(key)) return;
    }
    scrolledAway = true;
  };

  const handleJumpToBottom = () => {
    scrolledAway = false;
    setOwnCount(0);
    setAtBottom(true);
    scrollToBottom("smooth");
  };

  onMount(() => {
    const element = viewport;
    const inner = content;
    if (!element || !inner) return;

    // Let’s start at the last message: the tape opens up on the current.
    scrollToBottom();

    element.addEventListener("wheel", markScrolledAway, { passive: true });
    element.addEventListener("keydown", markScrolledAway);
    onCleanup(() => {
      element.removeEventListener("wheel", markScrolledAway);
      element.removeEventListener("keydown", markScrolledAway);
    });

    const observer = new MutationObserver((records) => {
      // Uploading history: not “new“ messages, but the reading position needs to be returned.
      if (anchor) {
        const height = element.scrollHeight - anchor.scrollHeight;
        element.scrollTop = anchor.scrollTop + height;
        anchor = null;
        return;
      }
      if (shouldFollow()) {
        element.scrollTop = element.scrollHeight;
        return;
      }
      let added = 0;
      for (const record of records) {
        if (record.target !== inner) continue;
        for (const node of record.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) added += 1;
        }
      }
      if (added > 0) setOwnCount((count) => count + added);
    });
    observer.observe(inner, { childList: true, subtree: true, characterData: true });
    onCleanup(() => observer.disconnect());

    // The height of the tape grows without mutations, for example when the picture gets loaded.
    if (typeof ResizeObserver !== "undefined") {
      const resizeObserver = new ResizeObserver(() => {
        if (shouldFollow()) element.scrollTop = element.scrollHeight;
      });
      resizeObserver.observe(inner);
      onCleanup(() => resizeObserver.disconnect());
    }
  });

  const buttonLabel = () => {
    const base = local.scrollButtonLabel ?? "Latest reports";
    const count = newCount();
    return count > 0 ? `${base}, new: ${count}` : base;
  };

  return (
    <div
      data-slot="message-scroller"
      class={cn("relative flex min-h-0 flex-col", local.class)}
      {...rest}
    >
      <div
        data-slot="message-scroller-viewport"
        ref={viewport}
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        aria-busy={local.busy ? "true" : undefined}
        aria-label={local["aria-label"]}
        aria-labelledby={local["aria-labelledby"]}
        tabIndex={local.tabIndex ?? 0}
        class={cn(
          // Overscroll-contain: Rolling the tape does not “trip“ onto the page.
          // Focus ring not removed: area available from keyboard (guns, PageUp).
          "min-h-0 flex-1 overflow-y-auto overscroll-contain",
          local.viewportClass,
        )}
        onScroll={handleScroll}
      >
        <div data-slot="message-scroller-content" ref={content} class="flex flex-col gap-4 p-4">
          {local.children}
        </div>
      </div>

      <Show when={!atBottom()}>
        <div class="pointer-events-none absolute inset-x-0 bottom-0">
          {/* Shadow tip at the edge: text is dissolved, not cut with a button.
              The page background is counted as the same as the scrolling area. */}
          <div
            class="h-scroll-fade w-full bg-linear-to-t from-(--scroll-fade-color) to-transparent"
            aria-hidden="true"
          />
          <div class="absolute inset-x-0 bottom-3 flex justify-center">
            <Button
              data-slot="message-scroller-button"
              variant="outline"
              size="sm"
              class="pointer-events-auto shadow-popover"
              aria-label={buttonLabel()}
              title={buttonLabel()}
              onClick={handleJumpToBottom}
            >
              <ArrowDown aria-hidden="true" />
              <Show when={newCount() > 0}>
                <span class="mono">{newCount()}</span>
              </Show>
            </Button>
          </div>
        </div>
      </Show>
    </div>
  );
}
