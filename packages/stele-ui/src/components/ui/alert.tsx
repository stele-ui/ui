import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Variants `Alert`The focus of status lives in CSS-shift `--alert-accent`:
 * It’s a icon reading, so the color is set in one place, not spreads
 * - I’m not sure.
 *
 * Setup - Iconcet | content | The icon column is compressed
 * when there is no icon,
 * `gap-x-3` only with the icon: without it, no retreat is necessary.
 *
 * root — request container(`@container`): in a narrow column, the action is withdrawn
 * under text (continued(`@max-[22rem]` y `AlertAction`)Otherwise, the button is half-screen wide
 * I’d put a title in a column with one word.
 */
export const alertVariants = cva(
  [
    "@container grid w-full grid-cols-[0px_1fr] items-start gap-y-1",
    "rounded-md border bg-card p-3 text-sm text-card-foreground",
    "has-[>[data-slot=alert-icon]]:grid-cols-[1rem_1fr]",
    "has-[>[data-slot=alert-icon]]:gap-x-3",
    "has-[>[data-slot=alert-action]]:grid-cols-[0px_1fr_auto]",
    "has-[>[data-slot=alert-icon]]:has-[>[data-slot=alert-action]]:grid-cols-[1rem_1fr_auto]",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "[--alert-accent:var(--muted-foreground)] border-border",
        success: "[--alert-accent:var(--success)] border-success",
        warning: "[--alert-accent:var(--warning)] border-warning",
        destructive: "[--alert-accent:var(--danger)] border-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

/**
 * Urgent options received `role="alert"` and they’re speaking immediately.
 * Information — `role="status"`: they should not interrupt the user.
 */
const URGENT_VARIANTS = new Set<string>(["warning", "destructive"]);

export type AlertProps = ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    class?: string;
  };

/**
 * Message block: status, title, explanation and action.
 *
 * Color here is only reinforcement: the icon is the meaning(`AlertIcon`),
 * The title and text. The same block without icon is still readable.
 *
 * @example
 * ```tsx
 * <Alert variant="warning">
 *   <AlertIcon><TriangleAlert /></AlertIcon>
 *   <AlertTitle>Place ends</AlertTitle>
 *   <AlertDescription>8% left, release the disk.</AlertDescription>
 *   <AlertAction><Button size="sm">Release</Button></AlertAction>
 * </Alert>
 * ```
 */
export function Alert(props: AlertProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "role"]);

  return (
    <div
      data-slot="alert"
      data-variant={local.variant ?? "default"}
      role={local.role ?? (URGENT_VARIANTS.has(local.variant ?? "default") ? "alert" : "status")}
      class={cn(alertVariants({ variant: local.variant }), local.class)}
      {...rest}
    />
  );
}

export type AlertIconProps = ComponentProps<"span">;

/** Icon stratum: 16px, the color of the option. By default, it’s hidden from the screenriders. */
export function AlertIcon(props: AlertIconProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <span
      data-slot="alert-icon"
      aria-hidden="true"
      class={cn(
        "col-start-1 row-start-1 mt-0.5 text-(--alert-accent)",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        local.class,
      )}
      {...rest}
    />
  );
}

export type AlertTitleProps = ComponentProps<"div">;

/** The message title is the only fat line in the block. */
export function AlertTitle(props: AlertTitleProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="alert-title"
      class={cn("col-start-2 row-start-1 text-sm font-bold tracking-[0.02em]", local.class)}
      {...rest}
    />
  );
}

export type AlertDescriptionProps = ComponentProps<"div">;

/** Description under heading: muffled text, second line. */
export function AlertDescription(props: AlertDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="alert-description"
      class={cn("col-start-2 row-start-2 text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type AlertActionProps = ComponentProps<"div">;

/**
 * The action in the upper right corner
 * Grid: otherwise, in a space without icon between text and action,
 * I’d like to double-empty.
 *
 * In a container, already 22rem, action moves to description and levels
 * The left side is a broad column, not a “Lint.“
 */
export function AlertAction(props: AlertActionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="alert-action"
      class={cn(
        "col-start-3 row-start-1 ms-3 flex items-center gap-2 justify-self-end",
        "@max-[22rem]:col-start-2 @max-[22rem]:row-start-3 @max-[22rem]:ms-0 @max-[22rem]:mt-1 @max-[22rem]:justify-self-start",
        local.class,
      )}
      {...rest}
    />
  );
}
