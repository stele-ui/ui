import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@solidjs/testing-library";

afterEach(() => {
  cleanup();
});

// jsdom не реализует часть Web API, на которые опираются примитивы Kobalte,
// Corvu, Embla и собственные компоненты кита.
if (!("ResizeObserver" in globalThis)) {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
}

// Embla (carousel), scroll-area и тени-подсказки смотрят на видимость узлов.
// Приведение через `as unknown as` — намеренно: у jsdom-заглушки нет смысла
// повторять все члены интерфейса, которые в тестах всё равно не читаются.
if (!("IntersectionObserver" in globalThis)) {
  class IntersectionObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  globalThis.IntersectionObserver = IntersectionObserverStub as unknown as typeof IntersectionObserver;
}

if (typeof window !== "undefined") {
  window.HTMLElement.prototype.scrollIntoView = () => {};
  if (!window.matchMedia) {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
  }
  if (!("PointerEvent" in window)) {
    // @ts-expect-error — полифил для jsdom
    window.PointerEvent = MouseEvent;
  }
}
