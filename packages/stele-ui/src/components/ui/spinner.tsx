import { Show, splitProps, type ComponentProps } from "solid-js";
import { LoaderCircle } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * The indicator size `prefers-reduced-motion`:
 * The arc remains visible but stops spinning - otherwise the interface
 * It turns into a source of irritation.
 */
export const spinnerVariants = cva("", {
  variants: {
    size: {
      sm: "size-4",
      md: "size-5",
      lg: "size-6",
    },
    variant: {
      circle: "animate-spin motion-reduce:animate-none",
      dots: "grid grid-cols-3 items-center gap-0.5",
    },
  },
  defaultVariants: {
    size: "md",
    variant: "circle",
  },
});

export type SpinnerProps = ComponentProps<"span"> &
  VariantProps<typeof spinnerVariants> & {
    class?: string;
    /** Text for the screenr. By default, “Dump.“ */
    label?: string;
  };

/**
 * Wait indicator `role="status"`, so the spinner shows up
 * It’s not just a silent animation.
 *
 * @example
 * ```tsx
 * <Spinner size="sm" label="Keep the Change" />
 * ```
 */
export function Spinner(props: SpinnerProps) {
  const [local, rest] = splitProps(props, ["class", "size", "variant", "label"]);

  const label = () => local.label ?? "Loading";

  return (
    <span
      data-slot="spinner"
      role="status"
      aria-label={label()}
      class={cn("inline-flex items-center justify-center text-muted-foreground", local.class)}
      {...rest}
    >
      <Show
        when={local.variant === "dots"}
        fallback={
          <LoaderCircle
            data-slot="spinner-icon"
            aria-hidden="true"
            class={spinnerVariants({ size: local.size })}
          />
        }
      >
        <span
          data-slot="spinner-dots"
          aria-hidden="true"
          class={cn(
            spinnerVariants({ variant: "dots", size: local.size }),
            "[&>span]:aspect-square [&>span]:rounded-full [&>span]:bg-current [&>span]:animate-pulse motion-reduce:[&>span]:animate-none",
            "[&>span:nth-child(2)]:[animation-delay:var(--transition-fast)] [&>span:last-child]:[animation-delay:var(--transition-slow)]",
          )}
        >
          <span />
          <span />
          <span />
        </span>
      </Show>
      {/* Text copy for cases where aria-label is not available: Role=state reads content. */}
      <span class="sr-only">{label()}</span>
    </span>
  );
}
