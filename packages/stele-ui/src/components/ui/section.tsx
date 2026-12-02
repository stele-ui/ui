import { createUniqueId, Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Смысловой блок страницы. `scroll-mt-header` компенсирует sticky-шапку
 * 56px: при переходе по якорю заголовок не уезжает под неё.
 */
export const sectionVariants = cva("scroll-mt-header", {
  variants: {
    spacing: {
      none: "py-0",
      sm: "py-6",
      md: "py-10",
      lg: "py-16",
    },
  },
  defaultVariants: {
    spacing: "md",
  },
});

export type SectionProps = ComponentProps<"section"> &
  VariantProps<typeof sectionVariants> & {
    /** Заголовок блока. Если не задан — шапка не рендерится, дети идут как есть. */
    title?: string;
    /** Пояснение под заголовком. */
    description?: string;
    /** Действия справа от заголовка (кнопка, ссылка, переключатель). */
    actions?: JSX.Element;
  };

/**
 * Секция страницы: вертикальные отступы из шкалы, якорь и опциональная шапка.
 *
 * @example
 * ```tsx
 * <Section id="api" title="API" description="Пропсы компонента">
 *   <PropsTable />
 * </Section>
 * ```
 */
export function Section(props: SectionProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "spacing",
    "title",
    "description",
    "actions",
    "children",
  ]);

  // Секция с заголовком становится ориентиром для скринридера: связываем её с
  // собственным `h2` через `aria-labelledby`, иначе `<section>` в дереве
  // доступности безымянная и по разделам не перейти.
  const titleId = createUniqueId();

  return (
    <section
      data-slot="section"
      aria-labelledby={local.title ? titleId : undefined}
      class={cn(sectionVariants({ spacing: local.spacing }), local.class)}
      {...rest}
    >
      <Show when={local.title || local.description || local.actions}>
        <SectionHeader
          title={local.title}
          description={local.description}
          actions={local.actions}
          titleId={titleId}
        />
      </Show>
      {local.children}
    </section>
  );
}

export type SectionHeaderProps = ComponentProps<"div"> & {
  title?: string;
  description?: string;
  actions?: JSX.Element;
  /** id заголовка — по нему `Section` ссылается на шапку из `aria-labelledby`. */
  titleId?: string;
};

/** Шапка секции: заголовок и описание слева, действия справа. */
export function SectionHeader(props: SectionHeaderProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "title",
    "description",
    "actions",
    "titleId",
    "children",
  ]);

  return (
    <div
      data-slot="section-header"
      class={cn(
        "mb-4 flex flex-col gap-2 md:flex-row md:items-start md:justify-between md:gap-4",
        local.class,
      )}
      {...rest}
    >
      <div data-slot="section-heading" class="flex min-w-0 flex-col gap-1">
        <Show when={local.title}>
          <SectionTitle id={local.titleId}>{local.title}</SectionTitle>
        </Show>
        <Show when={local.description}>
          <SectionDescription>{local.description}</SectionDescription>
        </Show>
        {local.children}
      </div>
      <Show when={local.actions}>
        <div data-slot="section-actions" class="flex shrink-0 flex-wrap items-center gap-2">
          {local.actions}
        </div>
      </Show>
    </div>
  );
}

export type SectionTitleProps = ComponentProps<"h2">;

/** Заголовок секции — `h2` 20px: ступень ниже `h1` страницы, но выше текста. */
export function SectionTitle(props: SectionTitleProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <h2
      data-slot="section-title"
      class={cn(
        "text-balance wrap-break-word text-xl font-bold tracking-[-0.01em] text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export type SectionDescriptionProps = ComponentProps<"p">;

/** Приглушённое описание секции. */
export function SectionDescription(props: SectionDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <p
      data-slot="section-description"
      class={cn("max-w-[70ch] wrap-break-word text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}
