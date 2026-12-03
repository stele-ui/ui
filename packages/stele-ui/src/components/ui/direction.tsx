import { createContext, splitProps, useContext, type Accessor, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";

export type Direction = "ltr" | "rtl";

const DirectionContext = createContext<Accessor<Direction>>();

export type DirectionProviderProps = ComponentProps<"div"> & {
  /** `ltr` - default, `rtl` - Arabic and Hebrew. */
  dir?: Direction;
  class?: string;
};

/**
 * Letter direction: The library components are being derived from the logic
 * (`ms-*` / `me-*`, `text-start`, `border-s`), so that you have enough to put out
 * `dir` On the ancestor, you don’t have to turn your hands around.
 *
 * The wrapper is transparent for folding(`contents`): `dir` affects the offspring
 * It’s the DOM, and she doesn’t have her own box,
 * The frame and the exits on the wrappings will not be drawn -- if you need a box,
 * Please pass `class="block …"`, and `cn()` It’ll take off `contents`.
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
 * Current letter `DirectionProvider` Returns `ltr` —
 * So you can rent the component in isolation without starting the provider.
 */
export function useDirection(): Accessor<Direction> {
  const context = useContext(DirectionContext);
  return context ?? (() => "ltr" as Direction);
}
