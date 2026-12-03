import { Show, splitProps, type Accessor, type ComponentProps } from "solid-js";
import type { PolymorphicProps } from "@kobalte/core";
import {
  Combobox as KobalteCombobox,
  useComboboxContext,
  type ComboboxContentOptions as KobalteComboboxContentOptions,
  type ComboboxControlProps as KobalteComboboxControlProps,
  type ComboboxIconProps as KobalteComboboxIconProps,
  type ComboboxInputProps as KobalteComboboxInputProps,
  type ComboboxItemDescriptionProps as KobalteComboboxItemDescriptionProps,
  type ComboboxItemIndicatorProps as KobalteComboboxItemIndicatorProps,
  type ComboboxItemLabelProps as KobalteComboboxItemLabelProps,
  type ComboboxItemProps as KobalteComboboxItemProps,
  type ComboboxRootProps as KobalteComboboxRootProps,
  type ComboboxSectionProps as KobalteComboboxSectionProps,
  type ComboboxTriggerProps as KobalteComboboxTriggerProps,
} from "@kobalte/core/combobox";
import { Check, ChevronDown } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { mergeDescribedBy, useField } from "./field";
import { controlSurface, listItemSurface, popoverSurface } from "../../lib/surfaces";

/**
 * Combobox Stele UI is a filterable clue list.
 *
 * Different `Select` And it’s a text field, so the focus is,
 * `aria-describedby` and `aria-invalid` They live on the inside `<input>`, and the frame on
 * wrap `ComboboxControl`I. Filtering, navigation and screening announcements —
 * as at `@kobalte/core/combobox`.
 *
 * `multiple` - Natival prop Kobalte: selected values show
 * Consumer through the Rander Prop `ComboboxControl` (in 0.13.14 parts)
 * `Tag`/`TagList` No, so his pills aren’t made up by a library.
 *
 * @example
 * ```tsx
 * <Combobox
 *   options={CITIES}
 *   optionValue="name"
 *   optionTextValue="name"
 *   placeholder="Start entering the city"
 *   itemComponent={(props) => (
 *     <ComboboxItem item={props.item}>
 *       <ComboboxItemLabel>{props.item.rawValue.name}</ComboboxItemLabel>
 *       <ComboboxItemIndicator />
 *     </ComboboxItem>
 *   )}
 * >
 *   <ComboboxControl>
 *     <ComboboxInput aria-label="City" />
 *     <ComboboxTrigger />
 *   </ComboboxControl>
 *   <ComboboxContent>
 *     <ComboboxEmpty>Nothing found</ComboboxEmpty>
 *     <ComboboxListbox />
 *   </ComboboxContent>
 * </Combobox>
 * ```
 */

export type ComboboxProps<Option, OptGroup = never> = PolymorphicProps<
  "div",
  KobalteComboboxRootProps<Option, OptGroup, "div">
> & {
  /** Field error: Field and frame are given a sign of error. */
  invalid?: boolean;
  class?: string;
};

/**
 * The root of the field, inside `<Field>` He’s getting it himself `disabled` And a sign of error.
 * `id` stays behind `ComboboxInput`: Focused control is input, on it
 * He’s watching `label[for]` Fields.
 *
 * `optionLabel` default is equal to `optionTextValue`: Kobalte holds three
 * different props (form value, search text and field text) and without
 * The field would be set up `String(option)` — «[object Object]“ For
 * - I’m not sure.
 */
export function Combobox<Option, OptGroup = never>(props: ComboboxProps<Option, OptGroup>) {
  const field = useField();
  const [local, rest] = splitProps(props as ComboboxProps<Option, OptGroup>, [
    "class",
    "invalid",
    "disabled",
    "optionLabel",
    "optionTextValue",
  ]);

  return (
    <KobalteCombobox
      data-slot="combobox"
      optionLabel={local.optionLabel ?? local.optionTextValue}
      optionTextValue={local.optionTextValue}
      disabled={local.disabled ?? field?.disabled()}
      // Kobalte paints the field `validationState`: Bull `invalid` library
      // We’re going to translate it into his dictionary. "valid" default - to data-attribute
      // The condition was always there, not just in error.
      validationState={local.invalid ?? field?.invalid() ? "invalid" : "valid"}
      class={cn("w-full", local.class)}
      {...rest}
    />
  );
}

export type ComboboxControlProps<Option = unknown> = PolymorphicProps<
  "div",
  KobalteComboboxControlProps<Option, "div">
> &
  VariantProps<typeof comboboxControlVariants> & {
    class?: string;
  };

/**
 * The size of the scale is the same as that of the `Input`: 28 / 36 / 44px. Height set
 * The field is a minimum, so the field is with the caps(`multiple`) grows down, not up
 * Horizontal setting.
 */
export const comboboxControlVariants = cva("", {
  variants: {
    size: {
      sm: "min-h-control-sm px-2.5 py-0.5",
      md: "min-h-control-md px-3 py-1",
      lg: "min-h-control-lg px-3.5 py-1.5",
    },
  },
  defaultVariants: { size: "md" },
});

/**
 * Field frame: `controlSurface` plus the “input ~ trigger“ position.
 *
 * The trick ring shows the wrapper(`focus-within`) - Self `<input>`
 * Inside the frame, the ring is going out, otherwise inside the counterwall, there would be two
 * We’re taking the error and blocking from the Kobalte attributes:
 * Not a form element, ARIA confessions live on `<input>`.
 *
 * Height is minimal, not fixed, and line is moved: at
 * `multiple` The selected values also live in the frame `h-control-md` and
 * `flex-nowrap` They have moved the trigger abroad (checked by:
 * `scrollWidth` 424 with `clientWidth` 382).
 */
export function ComboboxControl<Option = unknown>(props: ComboboxControlProps<Option>) {
  const [local, rest] = splitProps(props, ["class", "size"]);

  return (
    <KobalteCombobox.Control
      data-slot="combobox-control"
      class={cn(
        controlSurface,
        "flex flex-wrap items-center gap-x-2 gap-y-1",
        comboboxControlVariants({ size: local.size }),
        "focus-within:border-ring",
        "data-invalid:border-destructive",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}

export type ComboboxInputProps = PolymorphicProps<
  "input",
  KobalteComboboxInputProps<"input">
> & {
  class?: string;
};

/**
 * Text field within: no border and no background, 14px.
 * Inside `<Field>` She’s getting it `id`, `aria-describedby` and `aria-invalid`.
 */
export function ComboboxInput(props: ComboboxInputProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "id",
    "disabled",
    "aria-invalid",
    "aria-describedby",
  ]);

  return (
    <KobalteCombobox.Input
      data-slot="combobox-input"
      id={local.id ?? field?.controlId}
      disabled={local.disabled ?? field?.disabled()}
      aria-invalid={local["aria-invalid"] ?? (field?.invalid() || undefined)}
      aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
      class={cn(
        "h-full min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-sm text-foreground",
        "placeholder:text-muted-foreground",
        "hover:border-0 focus-visible:border-0",
        // The library ring draws a wrapper (`focus-within:border-ring`), i.e., input)
        // It would look like the second boundary of the same counter-altitude inside the frame.
        "outline-hidden",
        local.class,
      )}
      {...rest}
    />
  );
}

export type ComboboxTriggerProps = PolymorphicProps<
  "button",
  KobalteComboboxTriggerProps<"button">
> & {
  class?: string;
};

/**
 * Open button on the right(`tabIndex={-1}` y
 * Kobalte: Field focus is `<input>`, the arrow down opens the list.
 */
export function ComboboxTrigger(props: ComboboxTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteCombobox.Trigger
      data-slot="combobox-trigger"
      class={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-xs",
        "transition-colors duration-base ease-out",
        "disabled:pointer-events-none disabled:opacity-50",
        local.class,
      )}
      {...rest}
    >
      <Show when={local.children} fallback={<ComboboxIcon />}>
        {local.children}
      </Show>
    </KobalteCombobox.Trigger>
  );
}

export type ComboboxIconProps = PolymorphicProps<
  "span",
  KobalteComboboxIconProps<"span">
> & {
  class?: string;
};

/** Chevron. Kobalte defaults on the text “x“ — replacing the icon. */
export function ComboboxIcon(props: ComboboxIconProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteCombobox.Icon
      data-slot="combobox-icon"
      class={cn("text-muted-foreground", local.class)}
      {...rest}
    >
      <Show when={local.children} fallback={<ChevronDown class="size-4" aria-hidden="true" />}>
        {local.children}
      </Show>
    </KobalteCombobox.Icon>
  );
}

export type ComboboxContentProps = ComponentProps<"div"> &
  KobalteComboboxContentOptions & {
    class?: string;
  };

/**
 * The list that falls along with the portal: `Combobox.Portal` Inside, so
 * The user doesn’t think about the portal
 * (`sameWidth` The default is the default.
 */
export function ComboboxContent(props: ComboboxContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteCombobox.Portal>
      <KobalteCombobox.Content
        data-slot="combobox-content"
        class={cn(popoverSurface, local.class)}
        {...rest}
      >
        {local.children}
      </KobalteCombobox.Content>
    </KobalteCombobox.Portal>
  );
}

export type ComboboxListboxProps = Omit<ComponentProps<"ul">, "children"> & {
  /** The reference to a spinable element is if the list doesn’t hide itself. */
  scrollRef?: Accessor<HTMLElement | undefined>;
  /** Roll to the point with virtualization. */
  scrollToItem?: (key: string) => void;
  class?: string;
};

/**
 * List of items: `<ul role="listbox">`Paragraphs come from `itemComponent`
 * root, focus stays in field(`shouldUseVirtualFocus`), c) and current item
 * Lighted through `data-highlighted`.
 */
export function ComboboxListbox(props: ComboboxListboxProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCombobox.Listbox data-slot="combobox-listbox" class={cn(local.class)} {...rest} />
  );
}

export type ComboboxEmptyProps = ComponentProps<"div"> & { class?: string };

/**
 * Empty filter condition: only shown when filtered list
 * The void is read from `listState` Kobalte (size of collection after
 * The consumer does not need to pass it on to himself.
 *
 * For the block to be achievable, the root is needed `allowsEmptyCollection`:
 * Without him, Kobalte closes the list as soon as the filter has given us a match.
 */
export function ComboboxEmpty(props: ComboboxEmptyProps) {
  const context = useComboboxContext();
  const [local, rest] = splitProps(props, ["class", "children"]);

  const isEmpty = () => context.listState().collection().getSize() === 0;

  return (
    <Show when={isEmpty()}>
      <div
        data-slot="combobox-empty"
        class={cn("px-2 py-6 text-center text-sm text-muted-foreground", local.class)}
        {...rest}
      >
        {local.children}
      </div>
    </Show>
  );
}

export type ComboboxSectionProps = PolymorphicProps<
  "li",
  KobalteComboboxSectionProps<"li">
> & {
  class?: string;
};

/**
 * Group of points. Kobalte rendezvouss it separately `<li role="presentation">`,
 * The group points follow the flat list, which is not included in the DOM.
 */
export function ComboboxSection(props: ComboboxSectionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCombobox.Section
      data-slot="combobox-section"
      class={cn("mt-1 first:mt-0", local.class)}
      {...rest}
    />
  );
}

export type ComboboxGroupProps = ComboboxSectionProps & { class?: string };

/** Group of items with title - short form `ComboboxSection`. */
export function ComboboxGroup(props: ComboboxGroupProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <ComboboxSection data-slot="combobox-group" class={local.class} {...rest}>
      <ComboboxGroupLabel>{local.children}</ComboboxGroupLabel>
    </ComboboxSection>
  );
}

export type ComboboxGroupLabelProps = ComponentProps<"div"> & { class?: string };

/** Group title: muffled text, not a list item. */
export function ComboboxGroupLabel(props: ComboboxGroupLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="combobox-group-label"
      class={cn("px-2 py-1.5 text-sm font-medium text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type ComboboxItemProps = PolymorphicProps<"li", KobalteComboboxItemProps<"li">> & {
  class?: string;
};

/**
 * List item. `item` - Kobalte collection node: it’s given `itemComponent`
 * The root, the hands of such an object are not going to be.
 */
export function ComboboxItem(props: ComboboxItemProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCombobox.Item data-slot="combobox-item" class={cn(listItemSurface, local.class)} {...rest} />
  );
}

export type ComboboxItemLabelProps = PolymorphicProps<
  "div",
  KobalteComboboxItemLabelProps<"div">
> & {
  class?: string;
};

/**
 * Point tag: Kobalte links it to the option via `aria-labelledby`, so
 * The name of the paragraph that is available comes from here,
 * The search (in progress(`optionTextValue`).
 */
export function ComboboxItemLabel(props: ComboboxItemLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCombobox.ItemLabel
      data-slot="combobox-item-label"
      class={cn("min-w-0 flex-1 truncate", local.class)}
      {...rest}
    />
  );
}

export type ComboboxItemDescriptionProps = PolymorphicProps<
  "div",
  KobalteComboboxItemDescriptionProps<"div">
> & {
  class?: string;
};

/** Clarification under the paragraph: `aria-describedby` Options. */
export function ComboboxItemDescription(props: ComboboxItemDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteCombobox.ItemDescription
      data-slot="combobox-item-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type ComboboxItemIndicatorProps = PolymorphicProps<
  "div",
  KobalteComboboxItemIndicatorProps<"div">
> & {
  class?: string;
};

/** Checkpoint of the selected point: The choice is not only seen in color. */
export function ComboboxItemIndicator(props: ComboboxItemIndicatorProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteCombobox.ItemIndicator
      data-slot="combobox-item-indicator"
      class={cn("shrink-0", local.class)}
      {...rest}
    >
      <Show when={local.children} fallback={<Check class="size-4" aria-hidden="true" />}>
        {local.children}
      </Show>
    </KobalteCombobox.ItemIndicator>
  );
}
