import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * A void state is not a hole in the interface, but an explanation: what is here
 * So the background is going to be there `surface`, the dotted
 * HARLINE-LINE AND STEERING AS A SHORT.
 */
export const emptyVariants = cva(
  [
    "flex w-full flex-col items-center justify-center gap-3 text-center",
    "rounded-md border border-dashed border-border bg-surface",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "px-4 py-8",
        md: "px-6 py-12",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

/** The default text: meaningful rather than “No data“ is otherwise useless. */
const DEFAULT_TITLE = "No data yet";
const DEFAULT_DESCRIPTION = "New data will appear here when available.";

export type EmptyProps = Omit<ComponentProps<"div">, "children" | "title"> &
  VariantProps<typeof emptyVariants> & {
    class?: string;
    /** Icon or illustration above the title. */
    icon?: JSX.Element;
    /** Heading: default is a meaningful phrase, not a plug. */
    title?: JSX.Element;
    /** Description: What happens next? */
    description?: JSX.Element;
    /** Action: A button or a link that comes out of the void. */
    action?: JSX.Element;
    /**
     * Declare the condition of the screenr (`role="status"`) Please only include for
     * the void that appeared asynchronously after loading: at the static block
     * Live-region becomes noise -- on page four empty
     * The screenr will read all four.
     */
    announce?: boolean;
  };

/**
 * A void state with slots “icon    ♪ title ♪ description ♪ action.
 *
 * By default, the block is silent for the screenr: static void - part
 * If the condition came by request after
 * Paintings, turn on `announce` - Then the block will get `role="status"`.
 *
 * @example
 * ```tsx
 * <Empty
 *   icon={<Inbox />}
 *   title="No application yet"
 *   description="Send the first application, she’ll be here."
 *   action={<Button variant="primary">Create Application</Button>}
 * />
 * ```
 */
export function Empty(props: EmptyProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "size",
    "icon",
    "title",
    "description",
    "action",
    "role",
    "announce",
  ]);

  return (
    <div
      data-slot="empty"
      // The obvious role is stronger than the missing: `role="note"` still possible and c `announce`.
      role={local.role ?? (local.announce ? "status" : undefined)}
      class={cn(emptyVariants({ size: local.size }), local.class)}
      {...rest}
    >
      <Show when={local.icon}>
        <span
          data-slot="empty-icon"
          aria-hidden="true"
          class={cn(
            "flex items-center justify-center rounded-full border border-border bg-card p-2 text-muted-foreground",
            "[&_svg]:size-5 [&_svg]:shrink-0",
          )}
        >
          {local.icon}
        </span>
      </Show>

      <div data-slot="empty-text" class="flex flex-col gap-1">
        <div
          data-slot="empty-title"
          class="text-sm font-bold tracking-[0.02em] text-card-foreground"
        >
          {local.title ?? DEFAULT_TITLE}
        </div>
        {/* `m-0`: explanation is `<p>`, and without dumping it captures the retreats
            The items from the printer’s page, leaving the title. */}
        <p data-slot="empty-description" class="m-0 max-w-md text-balance text-sm text-muted-foreground">
          {local.description ?? DEFAULT_DESCRIPTION}
        </p>
      </div>

      <Show when={local.action}>
        <div data-slot="empty-action" class="mt-1 flex flex-wrap items-center justify-center gap-2">
          {local.action}
        </div>
      </Show>
    </div>
  );
}
