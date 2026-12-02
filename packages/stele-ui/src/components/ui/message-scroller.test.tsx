import { render, screen, waitFor } from "@solidjs/testing-library";
import { createSignal, For } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { MessageScroller } from "./message-scroller";

/** jsdom не умеет прокручивать: подменяем метрики области и шлём событие. */
function scrollTo(viewport: HTMLElement, metrics: { scrollTop: number; scrollHeight: number }) {
  Object.defineProperty(viewport, "scrollHeight", {
    value: metrics.scrollHeight,
    configurable: true,
  });
  Object.defineProperty(viewport, "clientHeight", { value: 400, configurable: true });
  viewport.scrollTop = metrics.scrollTop;
  viewport.dispatchEvent(new Event("scroll"));
}

function getViewport(): HTMLElement {
  const viewport = document.querySelector<HTMLElement>("[data-slot=message-scroller-viewport]");
  if (!viewport) throw new Error("Область прокрутки не найдена");
  return viewport;
}

describe("MessageScroller", () => {
  it("рендерит ленту как live-регион и не «протекает» прокруткой на страницу", () => {
    render(() => (
      <MessageScroller aria-label="Диалог">
        <p>Первое сообщение</p>
      </MessageScroller>
    ));

    const viewport = screen.getByRole("log", { name: "Диалог" });
    expect(viewport).toHaveAttribute("aria-live", "polite");
    expect(viewport.className).toContain("overscroll-contain");
    expect(viewport.className).toContain("overflow-y-auto");

    const content = viewport.querySelector("[data-slot=message-scroller-content]");
    expect(content).toHaveTextContent("Первое сообщение");
  });

  it("помечает ленту aria-busy во время генерации", () => {
    render(() => <MessageScroller busy aria-label="Диалог" />);
    expect(screen.getByRole("log", { name: "Диалог" })).toHaveAttribute("aria-busy", "true");
  });

  it("не показывает кнопку возврата, пока пользователь внизу", () => {
    render(() => <MessageScroller aria-label="Диалог" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("показывает кнопку с числом новых сообщений, когда пользователь читает историю", async () => {
    render(() => (
      <MessageScroller aria-label="Диалог" newMessageCount={3}>
        <p>Сообщение</p>
      </MessageScroller>
    ));

    scrollTo(getViewport(), { scrollTop: 0, scrollHeight: 1000 });

    const button = await screen.findByRole("button", { name: /новых: 3/ });
    expect(button).toHaveAttribute("data-slot", "message-scroller-button");
    expect(button).toHaveTextContent("3");
  });

  it("считает новые сообщения сам и сбрасывает счётчик при возврате вниз", async () => {
    const [messages, setMessages] = createSignal<string[]>([]);
    render(() => (
      <MessageScroller aria-label="Диалог">
        <For each={messages()}>{(text) => <p>{text}</p>}</For>
      </MessageScroller>
    ));

    const viewport = getViewport();
    scrollTo(viewport, { scrollTop: 0, scrollHeight: 1000 });

    setMessages(["Раз", "Два"]);
    const button = await screen.findByRole("button", { name: /новых: 2/ });

    button.click();
    await waitFor(() => expect(screen.queryByRole("button")).not.toBeInTheDocument());
    expect(viewport.scrollTop).toBe(1000);
  });

  it("не накручивает счётчик при внутренних мутациях существующего сообщения", async () => {
    render(() => (
      <MessageScroller aria-label="Диалог">
        <div data-testid="existing-msg">
          <span>Печатает...</span>
        </div>
      </MessageScroller>
    ));

    const viewport = getViewport();
    scrollTo(viewport, { scrollTop: 0, scrollHeight: 1000 });

    // Внутри существующего сообщения появляется новый DOM-элемент (например, замена индикатора на пузырь)
    screen.getByTestId("existing-msg").append(document.createElement("p"));

    // Кнопка возврата видна, но счётчика новых сообщений нет
    const button = await screen.findByRole("button", { name: "К последним сообщениям" });
    expect(button).not.toHaveTextContent(/\d+/);
  });

  it("не отключает автоскролл от колеса вниз или касания внизу ленты", async () => {
    render(() => (
      <MessageScroller aria-label="Диалог">
        <p>Первое</p>
      </MessageScroller>
    ));

    const viewport = getViewport();
    const inner = viewport.querySelector("[data-slot=message-scroller-content]");
    scrollTo(viewport, { scrollTop: 600, scrollHeight: 1000 });

    viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: 80, bubbles: true }));
    viewport.dispatchEvent(new Event("touchstart", { bubbles: true }));

    Object.defineProperty(viewport, "scrollHeight", { value: 1200, configurable: true });
    inner?.append(document.createElement("p"));

    await waitFor(() => expect(viewport.scrollTop).toBe(1200));
  });

  it("подгружает историю у верхней границы и сохраняет позицию чтения", async () => {
    const onLoadMore = vi.fn();
    render(() => <MessageScroller aria-label="Диалог" onLoadMore={onLoadMore} />);

    const viewport = getViewport();
    scrollTo(viewport, { scrollTop: 0, scrollHeight: 1000 });
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    // Вставка истории вверх: точка чтения не должна «прыгнуть» в начало.
    Object.defineProperty(viewport, "scrollHeight", { value: 1400, configurable: true });
    viewport
      .querySelector("[data-slot=message-scroller-content]")
      ?.append(document.createElement("p"));

    await waitFor(() => expect(viewport.scrollTop).toBe(400));
  });

  it("не утягивает вниз, если рост ленты вернул расстояние в порог «прилипания»", async () => {
    render(() => (
      <MessageScroller aria-label="Диалог">
        <p>Сообщение</p>
      </MessageScroller>
    ));

    const viewport = getViewport();
    const inner = viewport.querySelector("[data-slot=message-scroller-content]");
    // Человек отлистал вверх на 100px и читает историю.
    scrollTo(viewport, { scrollTop: 0, scrollHeight: 500 });
    viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: -100, bubbles: true }));

    // Ответ печатается: лента подросла, и арифметика снова говорит «ты внизу»
    // (расстояние 20px меньше порога 24px). Без признака ручной прокрутки
    // лента уехала бы вниз, хотя человек читает историю.
    Object.defineProperty(viewport, "scrollHeight", { value: 420, configurable: true });
    inner?.append(document.createElement("p"));

    expect(await screen.findByRole("button", { name: /новых: 1/ })).toBeInTheDocument();
    expect(viewport.scrollTop).toBe(0);
  });

  it("передаёт произвольные атрибуты и внешний класс", () => {
    render(() => <MessageScroller class="custom-class" data-testid="scroller" />);
    const root = screen.getByTestId("scroller");
    expect(root.className).toContain("custom-class");
    expect(root).toHaveAttribute("data-slot", "message-scroller");
  });
});
