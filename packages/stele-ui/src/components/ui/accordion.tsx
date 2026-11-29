import { splitProps, type ComponentProps } from "solid-js";
import { Accordion as KobalteAccordion } from "@kobalte/core/accordion";
import { ChevronDown } from "lucide-solid";
import { cn } from "../../lib/cn";

/**
 * Аккордеон: список раскрывающихся секций, разделённых hairline-границами.
 * Поведение и ARIA — Kobalte: `aria-expanded` / `aria-controls` на триггере,
 * `role="region"` на содержимом, стрелки и Home/End по триггерам.
 *
 * @example
 * ```tsx
 * <Accordion multiple={false} defaultValue={["a11y"]}>
 *   <AccordionItem value="a11y">
 *     <AccordionHeader>
 *       <AccordionTrigger>Доступность</AccordionTrigger>
 *     </AccordionHeader>
 *     <AccordionContent>Клавиатура и ARIA описаны ниже.</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
export type AccordionProps = ComponentProps<typeof KobalteAccordion>;
export type AccordionItemProps = ComponentProps<typeof KobalteAccordion.Item>;
export type AccordionHeaderProps = ComponentProps<typeof KobalteAccordion.Header>;
export type AccordionTriggerProps = ComponentProps<typeof KobalteAccordion.Trigger>;
export type AccordionContentProps = ComponentProps<typeof KobalteAccordion.Content>;

export function Accordion(props: AccordionProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteAccordion
      data-slot="accordion"
      class={cn("flex w-full flex-col", local.class)}
      {...rest}
    />
  );
}

/** Секция аккордеона. Последняя секция — без нижней границы: список не
 * заканчивается висящей в воздухе линией. */
export function AccordionItem(props: AccordionItemProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteAccordion.Item
      data-slot="accordion-item"
      class={cn("border-b border-border last:border-b-0", local.class)}
      {...rest}
    />
  );
}

/** Обёртка заголовка: по умолчанию `h3`, уровень меняется пропом `as`. */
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

/** Кнопка секции: занимает всю ширину, шеврон разворачивается по `data-state`. */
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
        class="size-4 shrink-0 text-muted-foreground transition-transform duration-base ease-out group-data-[state=open]/accordion-trigger:rotate-180"
        aria-hidden="true"
      />
    </KobalteAccordion.Trigger>
  );
}

/** Содержимое секции с плавной высотой — как у `Collapsible`. */
export function AccordionContent(props: AccordionContentProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobalteAccordion.Content
      data-slot="accordion-content"
      class={cn(
        "overflow-hidden text-sm text-muted-foreground",
        "transition-[height] duration-base ease-out",
        "data-[state=closed]:h-0 data-[state=open]:h-(--kb-collapsible-content-height)",
        "[&>div]:pb-4",
        local.class,
      )}
      {...rest}
    />
  );
}
