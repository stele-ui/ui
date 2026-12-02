import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Варианты врезки. Отличие от `Alert` — в интонации: здесь нет рамки по
 * кругу, нет заливки статусным цветом и нет иконки по умолчанию. Врезка
 * не перебивает поток текста, а лишь помечает, что дальше — ремарка.
 */
export const calloutVariants = cva(
  [
    "grid w-full grid-cols-[0px_1fr] items-start gap-y-1",
    "rounded-r-md border-l-2 bg-surface px-4 py-3 text-sm text-foreground",
    // Колонка иконки появляется только вместе с иконкой — иначе текст
    // уезжал бы вправо на пустом месте.
    "has-[>[data-slot=callout-icon]]:grid-cols-[1rem_1fr]",
    "has-[>[data-slot=callout-icon]]:gap-x-3",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "border-l-border [--callout-accent:var(--muted-foreground)] [--callout-title:var(--foreground)]",
        success: "border-l-success [--callout-accent:var(--success)] [--callout-title:var(--callout-accent)]",
        warning: "border-l-warning [--callout-accent:var(--warning)] [--callout-title:var(--callout-accent)]",
        destructive: "border-l-destructive [--callout-accent:var(--destructive)] [--callout-title:var(--callout-accent)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type CalloutProps = ComponentProps<"aside"> &
  VariantProps<typeof calloutVariants> & {
    class?: string;
  };

/**
 * Врезка в тексте: левая граница 2px, фон `surface`, радиус только справа.
 *
 * Роль `note` — «раздел, побочный по отношению к основному тексту»: так
 * скринридер понимает, что это ремарка, а не срочное сообщение.
 *
 * @example
 * ```tsx
 * <Callout>
 *   <CalloutTitle>Как считается лимит</CalloutTitle>
 *   <CalloutDescription>Учитываются только активные задачи за последние 30 дней.</CalloutDescription>
 * </Callout>
 * ```
 */
export function Callout(props: CalloutProps) {
  const [local, rest] = splitProps(props, ["class", "variant"]);

  return (
    <aside
      data-slot="callout"
      data-variant={local.variant ?? "default"}
      role="note"
      class={cn(calloutVariants({ variant: local.variant }), local.class)}
      {...rest}
    />
  );
}

export type CalloutIconProps = ComponentProps<"span">;

/** Необязательная иконка-маркер. Цвет — акцент варианта. */
export function CalloutIcon(props: CalloutIconProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <span
      data-slot="callout-icon"
      aria-hidden="true"
      class={cn(
        "col-start-1 row-start-1 mt-0.5 text-(--callout-accent)",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        local.class,
      )}
      {...rest}
    />
  );
}

export type CalloutTitleProps = ComponentProps<"p">;

/**
 * Заголовок врезки.
 *
 * `m-0` обязателен: части — это `<p>`, а потребитель почти всегда держит их
 * в типографике страницы (`.prose-stele p`, prose у Tailwind), где у абзаца
 * есть вертикальные отступы. Без сброса заголовок и текст разъезжались бы на
 * 24px, и врезка перестала бы быть плотным блоком.
 */
export function CalloutTitle(props: CalloutTitleProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <p
      data-slot="callout-title"
      class={cn(
        "col-start-2 row-start-1 m-0 text-sm font-bold tracking-[0.02em] text-(--callout-title)",
        local.class,
      )}
      {...rest}
    />
  );
}

export type CalloutDescriptionProps = ComponentProps<"p">;

/** Текст врезки: приглушённый, чтобы не спорить с основным содержимым. `m-0` — см. `CalloutTitle`. */
export function CalloutDescription(props: CalloutDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <p
      data-slot="callout-description"
      class={cn("col-start-2 row-start-2 m-0 text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}
