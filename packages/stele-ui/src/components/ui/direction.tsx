import { createContext, splitProps, useContext, type Accessor, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";

export type Direction = "ltr" | "rtl";

const DirectionContext = createContext<Accessor<Direction>>();

export type DirectionProviderProps = ComponentProps<"div"> & {
  /** `ltr` — по умолчанию, `rtl` — арабский и иврит. */
  dir?: Direction;
  class?: string;
};

/**
 * Направление письма. Компоненты кита набираются логическими свойствами
 * (`ms-*` / `me-*`, `text-start`, `border-s`), поэтому достаточно выставить
 * `dir` на предке — переворачивать раскладку руками не нужно.
 *
 * Обёртка прозрачна для раскладки (`contents`): `dir` влияет на потомков
 * через DOM, а собственной коробки у неё нет. Из этого следует, что фон,
 * рамка и отступы на самой обёртке не нарисуются — если нужна коробка,
 * передайте `class="block …"`, и `cn()` снимет `contents`.
 *
 * @example
 * ```tsx
 * <DirectionProvider dir="rtl">
 *   <Sidebar>…</Sidebar>
 * </DirectionProvider>
 * ```
 */
export function DirectionProvider(props: DirectionProviderProps) {
  const [local, rest] = splitProps(props, ["class", "dir"]);

  const dir: Accessor<Direction> = () => local.dir ?? "ltr";

  return (
    <DirectionContext.Provider value={dir}>
      <div
        data-slot="direction"
        dir={dir()}
        class={cn("contents", local.class)}
        {...rest}
      />
    </DirectionContext.Provider>
  );
}

/**
 * Текущее направление письма. Вне `DirectionProvider` возвращает `ltr` —
 * так компонент можно рендерить в изоляции, не заводя провайдер.
 */
export function useDirection(): Accessor<Direction> {
  const context = useContext(DirectionContext);
  return context ?? (() => "ltr" as Direction);
}
