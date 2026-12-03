import { createEffect, Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import CorvuResizable from "@corvu/resizable";
import { GripVertical } from "lucide-solid";
import { cn } from "../../lib/cn";

export type ResizableProps = ComponentProps<typeof CorvuResizable>;
export type ResizablePanelProps = ComponentProps<typeof CorvuResizable.Panel>;
export type ResizableHandleProps = ComponentProps<typeof CorvuResizable.Handle> & {
  /** Show a centrifuged pen on the splinter. */
  withHandle?: boolean;
};

/**
 * The panels are of variable size `@corvu/resizable`:: Division
 * Got it `role="separator"`, `aria-orientation`, `aria-valuenow/min/max`,
 * It is controlled by arrows (and Alt+fires for exact step).
 *
 * @example
 * ```tsx
 * <Resizable class="h-64 rounded-md border border-border">
 *   <ResizablePanel initialSize={0.3}>List</ResizablePanel>
 *   <ResizableHandle />
 *   <ResizablePanel>Content</ResizablePanel>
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

/** The panel. `minSize` / `maxSize` are considered as 0 to 1. */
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
 * The double click returns the panels to the original dimensions--
 * The first brand: the standard is removed before the first
 * - A user drag.
 */
export function ResizableHandle(props: ResizableHandleProps) {
  const context = CorvuResizable.useContext();
  const [local, rest] = splitProps(props, ["class", "onDblClick", "withHandle", "children"]);

  let baseline: number[] | undefined;

  createEffect(() => {
    const sizes = context.sizes();
    // The first point is the “how was“ arrangement:
    // The size changes further only by the actions of the user.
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
      title="Pull it to change the size. Double click is drop."
      class={cn(
        "relative flex items-center justify-center bg-border transition-colors duration-fast ease-out outline-none",
        "hover:bg-border-hover data-active:bg-foreground data-dragging:bg-foreground",
        // The visible line is 1px, the area of impact is wider: 4px on each side (9px in total).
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
