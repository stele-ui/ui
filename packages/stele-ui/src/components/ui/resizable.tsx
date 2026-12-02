import { createEffect, Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import CorvuResizable from "@corvu/resizable";
import { GripVertical } from "lucide-solid";
import { cn } from "../../lib/cn";

export type ResizableProps = ComponentProps<typeof CorvuResizable>;
export type ResizablePanelProps = ComponentProps<typeof CorvuResizable.Panel>;
export type ResizableHandleProps = ComponentProps<typeof CorvuResizable.Handle> & {
  /** Отображать центрированную плашку-ручку на разделителе. */
  withHandle?: boolean;
};

/**
 * Панели с изменяемым размером. Поведение — `@corvu/resizable`: разделитель
 * получает `role="separator"`, `aria-orientation`, `aria-valuenow/min/max`,
 * управляется стрелками (и Alt+стрелками для точного шага).
 *
 * @example
 * ```tsx
 * <Resizable class="h-64 rounded-md border border-border">
 *   <ResizablePanel initialSize={0.3}>Список</ResizablePanel>
 *   <ResizableHandle />
 *   <ResizablePanel>Содержимое</ResizablePanel>
 * </Resizable>
 * ```
 */
export function Resizable(props: ResizableProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <CorvuResizable
      data-slot="resizable"
      class={cn("overflow-hidden", local.class)}
      {...rest}
    />
  );
}

/** Панель. `minSize` / `maxSize` считаются в долях от 0 до 1. */
export function ResizablePanel(props: ResizablePanelProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <CorvuResizable.Panel
      data-slot="resizable-panel"
      class={cn("min-w-0 overflow-hidden", local.class)}
      {...rest}
    />
  );
}

/**
 * Разделитель. Двойной клик возвращает панели к исходным размерам —
 * тем, что были при первом рендере: эталон снимается до первого
 * пользовательского перетаскивания.
 */
export function ResizableHandle(props: ResizableHandleProps) {
  const context = CorvuResizable.useContext();
  const [local, rest] = splitProps(props, ["class", "onDblClick", "withHandle", "children"]);

  let baseline: number[] | undefined;

  createEffect(() => {
    const sizes = context.sizes();
    // Первое непустое значение — это раскладка «как отрендерили»:
    // дальше размеры меняются только действиями пользователя.
    if (baseline === undefined && sizes.length > 0) baseline = [...sizes];
  });

  const onDblClick: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent> = (event) => {
    const handler = local.onDblClick;
    if (typeof handler === "function") handler(event);
    else if (Array.isArray(handler)) handler[0](handler[1], event);

    if (baseline && baseline.length > 0) context.setSizes([...baseline]);
  };

  return (
    <CorvuResizable.Handle
      data-slot="resizable-handle"
      onDblClick={onDblClick}
      title="Потяните, чтобы изменить размер. Двойной клик — сброс."
      class={cn(
        "relative flex items-center justify-center bg-border transition-colors duration-fast ease-out outline-none",
        "hover:bg-border-hover data-[active]:bg-foreground data-[dragging]:bg-foreground",
        // Видимая линия — 1px, зона попадания шире: по 4px с каждой стороны (9px в сумме).
        "data-[orientation=horizontal]:h-full data-[orientation=horizontal]:w-px",
        "data-[orientation=horizontal]:after:absolute data-[orientation=horizontal]:after:-inset-x-1 data-[orientation=horizontal]:after:inset-y-0 data-[orientation=horizontal]:after:content-['']",
        "data-[orientation=vertical]:h-px data-[orientation=vertical]:w-full data-[orientation=vertical]:[&>div]:rotate-90",
        "data-[orientation=vertical]:after:absolute data-[orientation=vertical]:after:-inset-y-1 data-[orientation=vertical]:after:inset-x-0 data-[orientation=vertical]:after:content-['']",
        local.class,
      )}
      {...rest}
    >
      <Show when={local.withHandle}>
        <div
          data-slot="resizable-handle-grip"
          class="z-10 flex h-4 w-3 items-center justify-center rounded-xs border border-border bg-surface"
        >
          <GripVertical class="size-2.5 text-muted-foreground" aria-hidden="true" />
        </div>
      </Show>
      {local.children}
    </CorvuResizable.Handle>
  );
}
