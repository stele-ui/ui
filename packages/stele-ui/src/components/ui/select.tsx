import { Show, splitProps, type Accessor, type ComponentProps } from "solid-js";
import type { PolymorphicProps } from "@kobalte/core";
import {
  Select as KobalteSelect,
  useSelectContext,
  type SelectContentOptions as KobalteSelectContentOptions,
  type SelectIconProps as KobalteSelectIconProps,
  type SelectItemDescriptionProps as KobalteSelectItemDescriptionProps,
  type SelectItemIndicatorProps as KobalteSelectItemIndicatorProps,
  type SelectItemLabelProps as KobalteSelectItemLabelProps,
  type SelectItemProps as KobalteSelectItemProps,
  type SelectRootProps as KobalteSelectRootProps,
  type SelectSectionProps as KobalteSelectSectionProps,
  type SelectTriggerProps as KobalteSelectTriggerProps,
  type SelectValueProps as KobalteSelectValueProps,
} from "@kobalte/core/select";
import { Check, ChevronDown } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { mergeDescribedBy, mergeLabelledBy, useField } from "./field";
import { controlSurface, listItemSurface, popoverSurface } from "../../lib/surfaces";

/**
 * Select Stele UI is the selection of one or more values from the list.
 *
 * Conduct and ARIA are all over `@kobalte/core/select`: role `listbox`, navigation
 * By the arrows/Home/ End, search the first letter, focus back on the trigger.
 * List is not a field of entry: it cannot be printed, so “surface“
 * The countervale lives on a trigger.
 *
 * Kobalte’s list items are collected from the prop `options`, and the marking of the item
 * Requests through `itemComponent`This is his regular contract: `<SelectItem>`
 * and neighbours are intended for use within `itemComponent` /
 * `sectionComponent`, not as a separate child `SelectContent`.
 *
 * @example
 * ```tsx
 * <Select
 *   options={COUNTRIES}
 *   optionValue="code"
 *   optionTextValue="name"
 *   placeholder="Select Country"
 *   itemComponent={(props) => (
 *     <SelectItem item={props.item}>
 *       <SelectItemLabel>{props.item.rawValue.name}</SelectItemLabel>
 *       <SelectItemIndicator />
 *     </SelectItem>
 *   )}
 * >
 *   <SelectTrigger>
 *     <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
 *     <SelectIcon />
 *   </SelectTrigger>
 *   <SelectContent>
 *     <SelectListbox />
 *   </SelectContent>
 * </Select>
 * ```
 */

export type SelectProps<Option, OptGroup = never> = PolymorphicProps<
  "div",
  KobalteSelectRootProps<Option, OptGroup, "div">
> & {
  /** Field error: Trigger received `data-invalid` And the red frame. */
  invalid?: boolean;
  class?: string;
};

/**
 * The root of the list, inside `<Field>` He’s getting it himself `disabled` And the sign of error,
 * You don’t need to tie anything by hand. `id` stays behind `SelectTrigger`:: Exactly
 * Trigger is a focused control, looking at it `label[for]` Fields.
 */
export function Select<Option, OptGroup = never>(props: SelectProps<Option, OptGroup>) {
  const field = useField();
  const [local, rest] = splitProps(props as SelectProps<Option, OptGroup>, [
    "class",
    "invalid",
    "disabled",
  ]);

  return (
    <KobalteSelect
      data-slot="select"
      disabled={local.disabled ?? field?.disabled()}
      // Kobalte paints the trigger `validationState`: Bull `invalid` library
      // We’re going to translate it into his dictionary. "valid" default - to data-attribute
      // The condition was always there, not just in error.
      validationState={local.invalid ?? field?.invalid() ? "invalid" : "valid"}
      class={cn("w-full", local.class)}
      {...rest}
    />
  );
}

export type SelectTriggerProps = PolymorphicProps<
  "button",
  KobalteSelectTriggerProps<"button">
> &
  VariantProps<typeof selectTriggerVariants> & {
    class?: string;
  };

/**
 * Trigger dimensions are the same scale as the y `Input`: 28 / 36 / 44px
 * here, not in `lib/surfaces.ts`: counter-oil surface common with `date-picker`,
 * And the Trigger height is just his.
 */
export const selectTriggerVariants = cva(
  "flex items-center justify-between gap-2 text-left",
  {
    variants: {
      size: {
        sm: "h-control-sm px-2.5",
        md: "h-control-md px-3",
        lg: "h-control-lg px-3.5",
      },
    },
    defaultVariants: { size: "md" },
  },
);

/**
 * Trigger List - A Role button `button` and `aria-haspopup="listbox"`.
 * Framework — Common `controlSurface`, the trick lights the border, the library ring
 * comes from the core of the subject.
 */
export function SelectTrigger(props: SelectTriggerProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "size",
    "id",
    "disabled",
    "aria-invalid",
    "aria-describedby",
    "aria-labelledby",
  ]);

  return (
    <KobalteSelect.Trigger
      data-slot="select-trigger"
      id={local.id ?? field?.controlId}
      disabled={local.disabled ?? field?.disabled()}
      aria-invalid={local["aria-invalid"] ?? (field?.invalid() || undefined)}
      // Kobalte puts id in here, and `aria-labelledby` Interrupted
      // oral `label[for]`Without the id tag, the trigger is left without
      // Available name: Screenwriter reads only the selected value.
      aria-labelledby={mergeLabelledBy(local["aria-labelledby"], field)}
      aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
      class={cn(
        controlSurface,
        "data-invalid:border-destructive",
        selectTriggerVariants({ size: local.size }),
        local.class,
      )}
      {...rest}
    />
  );
}

export type SelectValueProps<Option = unknown> = PolymorphicProps<
  "span",
  KobalteSelectValueProps<Option, "span">
> & {
  class?: string;
};

/**
 * The value chosen. Without the children, Kobalte will show nothing. He doesn’t know how
 * Print the subject of the option, so the text is asked by the text-prop:
 *
 * ```tsx
 * <SelectValue<Country>>{(state) => state.selectedOption().name}</SelectValue>
 * ```
 *
 * Playsholder comes from piss `placeholder` The sign “no meaning of the
 * “Pick“ (pick(`data-placeholder`, library’s state dictionary): Kobalte
 * hangs on the same knot `data-placeholder-shown`, but under the library contract
 * The names of the state are written with their hands, just like in `native-select`.
 */
export function SelectValue<Option = unknown>(props: SelectValueProps<Option>) {
  const context = useSelectContext();
  const [local, rest] = splitProps(props, ["class", "children"]);

  const isPlaceholder = () => context.listState().selectionManager().isEmpty();

  return (
    <KobalteSelect.Value
      data-slot="select-value"
      data-placeholder={isPlaceholder() ? "" : undefined}
      class={cn(
        "min-w-0 flex-1 truncate text-left data-placeholder:text-muted-foreground",
        local.class,
      )}
      {...rest}
    >
      {local.children}
    </KobalteSelect.Value>
  );
}

export type SelectIconProps = PolymorphicProps<"span", KobalteSelectIconProps<"span">> & {
  class?: string;
};

/** Chevron on the right. Kobalte defaults on the text “x“, replacing the icon. */
export function SelectIcon(props: SelectIconProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteSelect.Icon
      data-slot="select-icon"
      class={cn("shrink-0 text-muted-foreground", local.class)}
      {...rest}
    >
      <Show when={local.children} fallback={<ChevronDown class="size-4" aria-hidden="true" />}>
        {local.children}
      </Show>
    </KobalteSelect.Icon>
  );
}

export type SelectContentProps = ComponentProps<"div"> &
  KobalteSelectContentOptions & {
    class?: string;
  };

/**
 * The list that falls along with the portal: `Select.Portal` Inside, so
 * The consumer doesn’t think about the portal `document.body` - or his
 * Cuts it `overflow` I’m just saying, you’re a parent.
 */
export function SelectContent(props: SelectContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteSelect.Portal>
      <KobalteSelect.Content
        data-slot="select-content"
        class={cn(popoverSurface, local.class)}
        {...rest}
      >
        {local.children}
      </KobalteSelect.Content>
    </KobalteSelect.Portal>
  );
}

// `children` The list is busy virtualizing Kobalte, and the items come from
// `itemComponent` The root is the consumer does not need this slot, so clean it up.
export type SelectListboxProps = Omit<ComponentProps<"ul">, "children"> & {
  /** The reference to a spinable element is if the list doesn’t hide itself. */
  scrollRef?: Accessor<HTMLElement | undefined>;
  /** Roll to the point with virtualization. */
  scrollToItem?: (key: string) => void;
  class?: string;
};

/**
 * List of items: `<ul role="listbox">`Paragraphs come from `itemComponent`
 * The root, so he doesn’t have any children.
 *
 * The trick ring here is consciously gasim
 * a real focus on the list itself and a general rule of the topic (in the case of the(`:focus-visible`)
 * Painted around the front of the second shot of 2px in color `--ring` - on a bright topic
 * Black, dark white
 * Point illuminated via `data-highlighted` (see para. `listItemSurface`), just like
 * It’s a library menu.
 */
export function SelectListbox(props: SelectListboxProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.Listbox
      data-slot="select-listbox"
      class={cn("outline-none", local.class)}
      {...rest}
    />
  );
}

export type SelectSectionProps = PolymorphicProps<"li", KobalteSelectSectionProps<"li">> & {
  class?: string;
};

/**
 * Group of points. Kobalte rendezvouss it as a separate item `<li role="presentation">`,
 * The group’s own points follow the flat list — there is no DOM input.
 * You need a headline. Take it `SelectGroup` or put it in `SelectGroupLabel`.
 */
export function SelectSection(props: SelectSectionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.Section
      data-slot="select-section"
      class={cn("mt-1 first:mt-0", local.class)}
      {...rest}
    />
  );
}

export type SelectGroupProps = SelectSectionProps & { class?: string };

/** Group of items with title - short form `SelectSection`. */
export function SelectGroup(props: SelectGroupProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <SelectSection data-slot="select-group" class={local.class} {...rest}>
      <SelectGroupLabel>{local.children}</SelectGroupLabel>
    </SelectSection>
  );
}

export type SelectGroupLabelProps = ComponentProps<"div"> & { class?: string };

/** Group title: muffled text, not a list item. */
export function SelectGroupLabel(props: SelectGroupLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="select-group-label"
      class={cn("px-2 py-1.5 text-sm font-medium text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type SelectItemProps = PolymorphicProps<"li", KobalteSelectItemProps<"li">> & {
  class?: string;
};

/**
 * List item. `item` - Kobalte collection node: it’s given `itemComponent`
 * The root, the hands of such an object are not going to be.
 */
export function SelectItem(props: SelectItemProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.Item data-slot="select-item" class={cn(listItemSurface, local.class)} {...rest} />
  );
}

export type SelectItemLabelProps = PolymorphicProps<
  "div",
  KobalteSelectItemLabelProps<"div">
> & {
  class?: string;
};

/**
 * The mark of the item. Kobalte links it to the option via `aria-labelledby`, so
 * The name of the paragraph is taken from here, not from the entire paragraph.
 * `flex-1` The point is then moved so that the selection indicator goes to the right.
 */
export function SelectItemLabel(props: SelectItemLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.ItemLabel
      data-slot="select-item-label"
      class={cn("min-w-0 flex-1 truncate", local.class)}
      {...rest}
    />
  );
}

export type SelectItemDescriptionProps = PolymorphicProps<
  "div",
  KobalteSelectItemDescriptionProps<"div">
> & {
  class?: string;
};

/** Clarification under the paragraph: `aria-describedby` Options. */
export function SelectItemDescription(props: SelectItemDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.ItemDescription
      data-slot="select-item-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type SelectItemIndicatorProps = PolymorphicProps<
  "div",
  KobalteSelectItemIndicatorProps<"div">
> & {
  class?: string;
};

/**
 * The selected item box. Only the selected ones show -- this Kobalte
 * it closes the requirement “choice is not only visible in colour“.
 */
export function SelectItemIndicator(props: SelectItemIndicatorProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteSelect.ItemIndicator
      data-slot="select-item-indicator"
      class={cn("shrink-0", local.class)}
      {...rest}
    >
      <Show when={local.children} fallback={<Check class="size-4" aria-hidden="true" />}>
        {local.children}
      </Show>
    </KobalteSelect.ItemIndicator>
  );
}

export type SelectLabelProps = ComponentProps<"span"> & { class?: string };

/** List label for case without `<Field>`:: by click translates focus into trigger. */
export function SelectLabel(props: SelectLabelProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.Label
      data-slot="select-label"
      class={cn("flex w-fit items-center text-sm font-medium text-foreground select-none", local.class)}
      {...rest}
    />
  );
}

export type SelectDescriptionProps = ComponentProps<"div"> & { class?: string };

/** The clue to the list is: Kobalte adds her id to the list `aria-describedby` Trigger. */
export function SelectDescription(props: SelectDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.Description
      data-slot="select-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type SelectErrorMessageProps = ComponentProps<"div"> & { class?: string };

/** Error text: Kobalte includes it in `aria-describedby`, role-- `alert`. */
export function SelectErrorMessage(props: SelectErrorMessageProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteSelect.ErrorMessage
      data-slot="select-error-message"
      class={cn("text-sm text-destructive", local.class)}
      {...rest}
    />
  );
}

export type SelectSeparatorProps = ComponentProps<"hr"> & { class?: string };

/** Horizontal divider between sections or points of the fall list. */
export function SelectSeparator(props: SelectSeparatorProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <hr
      data-slot="select-separator"
      class={cn("-mx-1 my-1 border-border", local.class)}
      {...rest}
    />
  );
}
