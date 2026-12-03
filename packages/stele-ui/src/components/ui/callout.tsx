import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * The options are the boxes `Alert` - in tone: there is no framework for
 * The circle, no fill in status color and no default icon
 * It does not interrupt the flow of text, but only notes that the next step is a recognition.
 */
export const calloutVariants = cva(
  [
    "grid w-full grid-cols-[0px_1fr] items-start gap-y-1",
    "rounded-r-md border-l-2 bg-surface px-4 py-3 text-sm text-foreground",
    // The icon column only appears with the icon — otherwise the text
    // I’d go right in the empty space.
    "has-[>[data-slot=callout-icon]]:grid-cols-[1rem_1fr]",
    "has-[>[data-slot=callout-icon]]:gap-x-3",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "border-l-border [--callout-accent:var(--muted-foreground)] [--callout-title:var(--foreground)]",
        success: "border-l-success [--callout-accent:var(--success)] [--callout-title:var(--callout-accent)]",
        warning: "border-l-warning [--callout-accent:var(--warning)] [--callout-title:var(--callout-accent)]",
        destructive: "border-l-destructive [--callout-accent:var(--destructive)] [--callout-title:var(--callout-accent)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type CalloutProps = ComponentProps<"aside"> &
  VariantProps<typeof calloutVariants> & {
    class?: string;
  };

/**
 * Box in text: left line 2px, background `surface`, radius only on the right.
 *
 * Role `note` - “a section side by side with the main text“: so
 * The screenr realizes it’s a recognition, not an emergency message.
 *
 * @example
 * ```tsx
 * <Callout>
 *   <CalloutTitle>As considered limit</CalloutTitle>
 *   <CalloutDescription>Only active tasks over the past 30 days are considered.</CalloutDescription>
 * </Callout>
 * ```
 */
export function Callout(props: CalloutProps) {
  const [local, rest] = splitProps(props, ["class", "variant"]);

  return (
    <aside
      data-slot="callout"
      data-variant={local.variant ?? "default"}
      role="note"
      class={cn(calloutVariants({ variant: local.variant }), local.class)}
      {...rest}
    />
  );
}

export type CalloutIconProps = ComponentProps<"span">;

/** It’s a non-binding icon marker, color is the focus of the option. */
export function CalloutIcon(props: CalloutIconProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <span
      data-slot="callout-icon"
      aria-hidden="true"
      class={cn(
        "col-start-1 row-start-1 mt-0.5 text-(--callout-accent)",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        local.class,
      )}
      {...rest}
    />
  );
}

export type CalloutTitleProps = ComponentProps<"p">;

/**
 * The title of the box.
 *
 * `m-0` Mandatory: parts are `<p>`, and the consumer almost always holds them
 * in the printing press(`.prose-stele p`, see table at Tailwind) where the paragraph
 * There are vertical derogations. Without throwing the title and text would be spread to
 * 24px, and the cut wouldn’t be a tight block.
 */
export function CalloutTitle(props: CalloutTitleProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <p
      data-slot="callout-title"
      class={cn(
        "col-start-2 row-start-1 m-0 text-sm font-bold tracking-[0.02em] text-(--callout-title)",
        local.class,
      )}
      {...rest}
    />
  );
}

export type CalloutDescriptionProps = ComponentProps<"p">;

/** Text of the box: muffled to avoid arguing with the main contents. `m-0` - See also the “Background“ of the “Background“ Act, para. `CalloutTitle`. */
export function CalloutDescription(props: CalloutDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <p
      data-slot="callout-description"
      class={cn("col-start-2 row-start-2 m-0 text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}
