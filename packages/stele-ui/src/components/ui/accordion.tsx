import { splitProps, type ComponentProps } from "solid-js";
import { Accordion as KobalteAccordion } from "@kobalte/core/accordion";
import { useCollapsibleContext } from "@kobalte/core/collapsible";
import { ChevronDown } from "lucide-solid";
import { cn } from "../../lib/cn";

/**
 * Accordeon: list of open sections separated by hairline borders.
 * Conduct and ARIA - Kobalte: `aria-expanded` / `aria-controls` on a trigger,
 * `role="region"` on contents, arrows and Home/End triggers.
 *
 * @example
 * ```tsx
 * <Accordion multiple={false} defaultValue={["a11y"]}>
 *   <AccordionItem value="a11y">
 *     <AccordionHeader>
 *       <AccordionTrigger>Accessibility</AccordionTrigger>
 *     </AccordionHeader>
 *     <AccordionContent>The keyboard and ARIA are described below.</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
export type AccordionProps = ComponentProps<typeof KobalteAccordion> & {
  /** Alias to `onChange` for compatibility with API Shadcn. */
  onValueChange?: (value: string[]) => void;
};
export type AccordionItemProps = ComponentProps<typeof KobalteAccordion.Item>;
export type AccordionHeaderProps = ComponentProps<typeof KobalteAccordion.Header>;
export type AccordionTriggerProps = ComponentProps<typeof KobalteAccordion.Trigger>;
export type AccordionContentProps = ComponentProps<typeof KobalteAccordion.Content>;

export function Accordion(props: AccordionProps) {
  const [local, rest] = splitProps(props, ["class", "onChange", "onValueChange"]);
  return (
    <KobalteAccordion
      data-slot="accordion"
      onChange={(val) => {
        local.onChange?.(val);
        local.onValueChange?.(val);
      }}
      class={cn("flex w-full flex-col", local.class)}
      {...rest}
    />
  );
}

/** The accordion section, the last section, no lower boundary: list not
 * ends with a line hanging in the air. */
export function AccordionItem(props: AccordionItemProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteAccordion.Item
      data-slot="accordion-item"
      forceMount
      class={cn("border-b border-border last:border-b-0", local.class)}
      {...rest}
    />
  );
}

/** Heading wrapper: default `h3`, level changes in the missing `as`. */
export function AccordionHeader(props: AccordionHeaderProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteAccordion.Header
      data-slot="accordion-header"
      class={cn("flex", local.class)}
      {...rest}
    />
  );
}

/** Section button: takes full width, chevron follows `aria-expanded`. */
export function AccordionTrigger(props: AccordionTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <KobalteAccordion.Trigger
      data-slot="accordion-trigger"
      class={cn(
        "group/accordion-trigger flex flex-1 items-center justify-between gap-3 py-3 text-start",
        "font-sans text-sm font-bold tracking-[0.01em] text-foreground",
        "transition-colors duration-base ease-out hover:text-muted-foreground",
        "disabled:pointer-events-none disabled:opacity-50",
        local.class,
      )}
      {...rest}
    >
      {local.children}
      <ChevronDown
        class="size-4 shrink-0 text-muted-foreground transition-transform duration-base ease-out group-aria-expanded/accordion-trigger:rotate-180"
        aria-hidden="true"
      />
    </KobalteAccordion.Trigger>
  );
}

/** The contents of the section remain marked during the closing period. */
export function AccordionContent(props: AccordionContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);
  const { isOpen } = useCollapsibleContext();
  return (
    <KobalteAccordion.Content
      data-slot="accordion-content"
      attr:inert={isOpen() ? undefined : ""}
      aria-hidden={isOpen() ? undefined : "true"}
      class={cn("group/accordion-content text-sm text-muted-foreground", local.class)}
      {...rest}
    >
      {/* Internet transition: Kobalte temporarily shuts it off on the area itself when measured. */}
      <div class="grid grid-rows-[0fr] transition-[grid-template-rows] duration-base ease-out group-data-expanded/accordion-content:grid-rows-[1fr] starting:grid-rows-[0fr]">
        <div class="min-h-0 overflow-hidden">
          {/* When traffic is reduced, height changes immediately, and text shows no change. */}
          <div class="pb-4 transition-opacity duration-fast motion-reduce:opacity-0 motion-reduce:group-data-expanded/accordion-content:opacity-100">
            {local.children}
          </div>
        </div>
      </div>
    </KobalteAccordion.Content>
  );
}
