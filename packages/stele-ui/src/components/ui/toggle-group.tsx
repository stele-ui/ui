import {
  createContext,
  createSignal,
  splitProps,
  useContext,
  type Accessor,
  type ComponentProps,
} from "solid-js";
import { ToggleGroup as KobalteToggleGroup } from "@kobalte/core/toggle-group";
import type { VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { toggleVariants } from "./toggle";

type ToggleGroupContextValue = {
  isPressed: (value: string) => boolean;
  variant: Accessor<VariantProps<typeof toggleVariants>["variant"]>;
  size: Accessor<VariantProps<typeof toggleVariants>["size"]>;
  disabled: Accessor<boolean>;
  orientation: Accessor<"horizontal" | "vertical">;
};

const ToggleGroupContext = createContext<ToggleGroupContextValue>();

export type ToggleGroupProps = Omit<ComponentProps<"div">, "onChange"> &
  VariantProps<typeof toggleVariants> & {
    /** Select value: string or array at `multiple`. */
    value?: string | string[] | null;
    defaultValue?: string | string[] | null;
    onChange?: (value: string | string[] | null) => void;
    /** Allow multiple points to be selected simultaneously. */
    multiple?: boolean;
    disabled?: boolean;
    orientation?: "horizontal" | "vertical";
    class?: string;
  };

const toSet = (value: string | string[] | null | undefined): Set<string> =>
  new Set(value == null ? [] : Array.isArray(value) ? value : [value]);

/**
 * Switch group: one or more active points glued to
 * Common control.
 *
 * Keyboards are from Kobalte (floats move focus, Space/Enter switch),
 * Select is read via `data-state` (`on`/`off`) and `aria-pressed`.
 */
export function ToggleGroup(props: ToggleGroupProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "variant",
    "size",
    "value",
    "defaultValue",
    "onChange",
    "multiple",
    "disabled",
    "orientation",
  ]);

  const [selection, setSelection] = createSignal<Set<string>>(toSet(local.defaultValue));
  const activeSet = () => (local.value !== undefined ? toSet(local.value) : selection());

  const context: ToggleGroupContextValue = {
    isPressed: (value) => activeSet().has(value),
    variant: () => local.variant,
    size: () => local.size,
    disabled: () => local.disabled ?? false,
    orientation: () => local.orientation ?? "horizontal",
  };

  return (
    <ToggleGroupContext.Provider value={context}>
      <KobalteToggleGroup
        data-slot="toggle-group"
        data-orientation={local.orientation ?? "horizontal"}
        // Kobalte typels onChange by “single | Multiple“;
        // We’re gonna normalize both cases into the array and let them go out as they are.
        multiple={local.multiple as true}
        value={local.value as string & string[]}
        defaultValue={local.defaultValue as string & string[]}
        disabled={local.disabled}
        orientation={local.orientation}
        onChange={((value: string | string[] | null) => {
          if (local.value === undefined) setSelection(toSet(value));
          local.onChange?.(value);
        }) as (value: string[]) => void}
        class={cn(
          "isolate inline-flex w-fit items-stretch",
          local.orientation === "vertical" ? "flex-col" : "flex-row",
          local.class,
        )}
        {...rest}
      />
    </ToggleGroupContext.Provider>
  );
}

export type ToggleGroupItemProps = Omit<ComponentProps<"button">, "value"> &
  VariantProps<typeof toggleVariants> & {
    value: string;
    class?: string;
  };

/** Group point: He will inherit the option and size of the group, and he can re-defined them. */
export function ToggleGroupItem(props: ToggleGroupItemProps) {
  const group = useContext(ToggleGroupContext);
  const [local, rest] = splitProps(props, ["class", "variant", "size", "value", "disabled"]);

  const pressed = () => group?.isPressed(local.value) ?? false;
  const vertical = () => group?.orientation() === "vertical";

  return (
    <KobalteToggleGroup.Item
      data-slot="toggle-group-item"
      data-state={pressed() ? "on" : "off"}
      value={local.value}
      disabled={local.disabled ?? group?.disabled()}
      class={cn(
        toggleVariants({
          variant: local.variant ?? group?.variant(),
          size: local.size ?? group?.size(),
        }),
        // Scene: common suture 1px instead of 2px and radius only for outer edges.
        // The axis is taken from the group: horizontal in the vertical position of the seam,
        // Otherwise, the neighbouring points would be horizontal.
        vertical()
          ? "not-first:-mt-px not-first:rounded-t-none not-last:rounded-b-none"
          : "not-first:-ms-px not-first:rounded-s-none not-last:rounded-e-none",
        // The frame of the selected point shall overlap the common seam even if
        // The next point is under the crucifix or focus.
        "focus-visible:z-10 data-pressed:z-20 data-pressed:focus-visible:z-30",
        local.class,
      )}
      {...rest}
    />
  );
}

export type ToggleGroupSeparatorProps = ComponentProps<"div"> & { class?: string };

/** The narline between the group’s point blocks. */
export function ToggleGroupSeparator(props: ToggleGroupSeparatorProps) {
  const group = useContext(ToggleGroupContext);
  const [local, rest] = splitProps(props, ["class"]);

  // The divider goes forward: in a row it is vertical, in a column -
  // Horizontal.
  const horizontal = () => group?.orientation() === "vertical";

  return (
    <div
      data-slot="toggle-group-separator"
      role="separator"
      aria-orientation={horizontal() ? "horizontal" : "vertical"}
      class={cn(
        "shrink-0 self-stretch bg-border",
        horizontal() ? "h-px w-full not-first:-mt-px" : "w-px not-first:-ms-px",
        local.class,
      )}
      {...rest}
    />
  );
}
