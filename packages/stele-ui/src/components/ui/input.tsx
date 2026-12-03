import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { controlSurface } from "../../lib/surfaces";
import { mergeDescribedBy, useField } from "./field";

export const inputVariants = cva(controlSurface, {
  variants: {
    size: {
      sm: "h-control-sm px-2.5",
      md: "h-control-md px-3",
      lg: "h-control-lg px-3.5",
    },
  },
  defaultVariants: { size: "md" },
});

export type InputProps = Omit<ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants> & {
    class?: string;
  };

/**
 * Stele UI: 36px height field, 4px radius, card background, hailine frame.
 *
 * Inside `<Field>` She’s getting it `id`, `aria-describedby` and `aria-invalid` —
 * You don’t need to tie anything by hand.
 *
 * @example
 * ```tsx
 * <Input type="email" placeholder="you@example.com" />
 * ```
 */
export function Input(props: InputProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "size",
    "id",
    "disabled",
    "aria-invalid",
    "aria-describedby",
  ]);

  return (
    <input
      data-slot="input"
      id={local.id ?? field?.controlId}
      disabled={local.disabled ?? field?.disabled()}
      aria-invalid={local["aria-invalid"] ?? (field?.invalid() || undefined)}
      aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
      class={cn(
        inputVariants({ size: local.size }),
        // File input is the only one with an internal button:
        // Her own frame and set the height of 28px (as in Shadcn), otherwise
        // The browser button opens the field and it looks like two counterwalls.
        "file:inline-flex file:h-7 file:items-center file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}
