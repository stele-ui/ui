import { splitProps, type ComponentProps } from "solid-js";
import { Accordion as KobalteAccordion } from "@kobalte/core/accordion";
import { useCollapsibleContext } from "@kobalte/core/collapsible";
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
export type AccordionProps = ComponentProps<typeof KobalteAccordion> & {
  /** Алиас к `onChange` для совместимости с API shadcn. */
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

/** Секция аккордеона. Последняя секция — без нижней границы: список не
 * заканчивается висящей в воздухе линией. */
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

/** Кнопка секции: занимает всю ширину, шеврон следует за `aria-expanded`. */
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

/** Содержимое секции остаётся в разметке на время сворачивания. */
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
      {/* Переход на внутренней сетке: Kobalte временно отключает его на самой области при измерении. */}
      <div class="grid grid-rows-[0fr] transition-[grid-template-rows] duration-base ease-out group-data-[expanded]/accordion-content:grid-rows-[1fr] starting:grid-rows-[0fr]">
        <div class="min-h-0 overflow-hidden">
          {/* При уменьшении движения высота меняется сразу, а текст проявляется без сдвига. */}
          <div class="pb-4 transition-opacity duration-fast motion-reduce:opacity-0 motion-reduce:group-data-[expanded]/accordion-content:opacity-100">
            {local.children}
          </div>
        </div>
      </div>
    </KobalteAccordion.Content>
  );
}
