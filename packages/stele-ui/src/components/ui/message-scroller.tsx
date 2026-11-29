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

/** Обработчик прокрутки вешается на область, а не на корень: корень не скроллится. */
export type MessageScrollerScrollHandler = (
  event: Event & { currentTarget: HTMLDivElement; target: Element },
) => void;

export type MessageScrollerProps = Omit<ComponentProps<"div">, "onScroll"> & {
  /** Содержимое ленты: `Message`, `Marker`, `Trace`. */
  children?: JSX.Element;
  /**
   * Новые сообщения, пока пользователь читает историю. Без пропа компонент
   * считает новые сообщения сам — по добавленным в ленту узлам.
   */
  newMessageCount?: number;
  /** Идёт генерация: у области выставляется `aria-busy`. */
  busy?: boolean;
  /** Подгрузка истории вверх: вызывается при подходе к верхней границе. */
  onLoadMore?: () => void | Promise<void>;
  /** Насколько близко к низу считается «пользователь внизу». */
  stickThreshold?: number;
  /** Порог срабатывания подгрузки истории от верхней границы. */
  loadMoreThreshold?: number;
  /** Подпись кнопки возврата к последним сообщениям. */
  scrollButtonLabel?: string;
  /** Классы области прокрутки: фон, скругление, отступы. */
  viewportClass?: string;
  /** Прокрутка области: внешний обработчик вызывается после внутренней логики. */
  onScroll?: MessageScrollerScrollHandler;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Область прокрутки должна быть достижима с клавиатуры — по умолчанию `0`. */
  tabIndex?: number;
};

/**
 * Лента сообщений с «прилипанием» к низу.
 *
 * Автоскролл включается только тогда, когда пользователь уже внизу: если он
 * ушёл читать историю, лента не дёргается, а копит счётчик новых сообщений и
 * показывает кнопку возврата. Подгрузка истории вверх сохраняет точку чтения:
 * высота добавленного контента прибавляется к `scrollTop`.
 *
 * @example
 * ```tsx
 * <MessageScroller busy={generating} onLoadMore={loadOlder} class="h-[32rem]">
 *   <Message role="assistant">Привет</Message>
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
   * Пользователь ушёл читать историю. Одного расстояния до низа мало: пока
   * ответ печатается по слову, лента растёт и расстояние снова попадает в
   * порог — тогда автопрокрутка возвращает человека вниз, хотя он этого не
   * просил. Поэтому «прилипание» выключается осознанным движением вверх и
   * включается обратно только у нижней границы.
   */
  let scrolledAway = false;

  /** Точка чтения до вставки истории: нужна, чтобы вернуть её на место. */
  let anchor: { scrollHeight: number; scrollTop: number } | null = null;

  const stickThreshold = () => local.stickThreshold ?? 24;
  const loadMoreThreshold = () => local.loadMoreThreshold ?? 64;
  const newCount = () => local.newMessageCount ?? ownCount();

  const scrollToBottom = (behavior: ScrollBehavior = "auto") => {
    const element = viewport;
    if (!element) return;
    // jsdom и старые движки не знают scrollTo — пишем scrollTop напрямую.
    if (behavior === "smooth" && typeof element.scrollTo === "function") {
      element.scrollTo({ top: element.scrollHeight, behavior });
      return;
    }
    element.scrollTop = element.scrollHeight;
  };

  /** Можно ли догонять низ: только если человек не отлистал историю вручную. */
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
    } else if (element.scrollTop <= loadMoreThreshold()) void loadMore();
    local.onScroll?.(event);
  };

  /** Намерение важнее арифметики: колесо, палец и клавиши вверх гасят слежение. */
  const markScrolledAway = (event: Event) => {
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

    // Стартуем у последнего сообщения: лента открывается на актуальном.
    scrollToBottom();

    element.addEventListener("wheel", markScrolledAway, { passive: true });
    element.addEventListener("touchstart", markScrolledAway, { passive: true });
    element.addEventListener("keydown", markScrolledAway);
    onCleanup(() => {
      element.removeEventListener("wheel", markScrolledAway);
      element.removeEventListener("touchstart", markScrolledAway);
      element.removeEventListener("keydown", markScrolledAway);
    });

    const observer = new MutationObserver((records) => {
      // Подгрузка истории вверх: сообщения не «новые», а позицию чтения надо вернуть.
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
        for (const node of record.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) added += 1;
        }
      }
      if (added > 0) setOwnCount((count) => count + added);
    });
    observer.observe(inner, { childList: true, subtree: true, characterData: true });
    onCleanup(() => observer.disconnect());

    // Высота ленты растёт и без мутаций — например, когда догрузилась картинка.
    if (typeof ResizeObserver !== "undefined") {
      const resizeObserver = new ResizeObserver(() => {
        if (shouldFollow()) element.scrollTop = element.scrollHeight;
      });
      resizeObserver.observe(inner);
      onCleanup(() => resizeObserver.disconnect());
    }
  });

  const buttonLabel = () => {
    const base = local.scrollButtonLabel ?? "К последним сообщениям";
    const count = newCount();
    return count > 0 ? `${base}, новых: ${count}` : base;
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
          // overscroll-contain: прокрутка ленты не «протекает» на страницу.
          // Кольцо фокуса не снимаем: область доступна с клавиатуры (стрелки, PageUp).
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
          {/* Тень-подсказка у края: текст растворяется, а не режется кнопкой.
              Считается от фона страницы — область прокрутки красят тем же. */}
          <div
            class="h-scroll-fade w-full bg-gradient-to-t from-(--scroll-fade-color) to-transparent"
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
