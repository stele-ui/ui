import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Варианты `Alert`. Акцент статуса живёт в CSS-переменной `--alert-accent`:
 * её читает иконка, поэтому цвет задаётся в одном месте, а не расползается
 * по разметке частей.
 *
 * Раскладка — сетка «иконка | контент | действие». Колонка иконки сжимается
 * в ноль, когда иконки нет (иначе слева оставался бы пустой отступ), а
 * `gap-x-3` включается только вместе с иконкой: без неё отступ не нужен.
 *
 * Корень — контейнер запроса (`@container`): в узкой колонке действие уходит
 * под текст (`@max-[22rem]` у `AlertAction`). Иначе кнопка шириной в пол-экрана
 * выдавливала бы заголовок в столбик по одному слову.
 */
export const alertVariants = cva(
  [
    "@container grid w-full grid-cols-[0px_1fr] items-start gap-y-1",
    "rounded-md border bg-card p-3 text-sm text-card-foreground",
    "has-[>[data-slot=alert-icon]]:grid-cols-[1rem_1fr]",
    "has-[>[data-slot=alert-icon]]:gap-x-3",
    "has-[>[data-slot=alert-action]]:grid-cols-[0px_1fr_auto]",
    "has-[>[data-slot=alert-icon]]:has-[>[data-slot=alert-action]]:grid-cols-[1rem_1fr_auto]",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "[--alert-accent:var(--muted-foreground)] border-border",
        success: "[--alert-accent:var(--success)] border-success",
        warning: "[--alert-accent:var(--warning)] border-warning",
        destructive: "[--alert-accent:var(--danger)] border-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

/**
 * Срочные варианты получают `role="alert"` и озвучиваются немедленно.
 * Информационные — `role="status"`: они не должны перебивать пользователя.
 */
const URGENT_VARIANTS = new Set<string>(["warning", "destructive"]);

export type AlertProps = ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    class?: string;
  };

/**
 * Блок сообщения: статус, заголовок, пояснение и действие.
 *
 * Цвет здесь — только подкрепление: смысл несут иконка (`AlertIcon`),
 * заголовок и текст. Тот же блок без иконки остаётся читаемым.
 *
 * @example
 * ```tsx
 * <Alert variant="warning">
 *   <AlertIcon><TriangleAlert /></AlertIcon>
 *   <AlertTitle>Место заканчивается</AlertTitle>
 *   <AlertDescription>Осталось 8% — освободите диск.</AlertDescription>
 *   <AlertAction><Button size="sm">Освободить</Button></AlertAction>
 * </Alert>
 * ```
 */
export function Alert(props: AlertProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "role"]);

  return (
    <div
      data-slot="alert"
      data-variant={local.variant ?? "default"}
      role={local.role ?? (URGENT_VARIANTS.has(local.variant ?? "default") ? "alert" : "status")}
      class={cn(alertVariants({ variant: local.variant }), local.class)}
      {...rest}
    />
  );
}

export type AlertIconProps = ComponentProps<"span">;

/** Слот иконки: 16px, цвет акцента варианта. По умолчанию скрыта от скринридеров. */
export function AlertIcon(props: AlertIconProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <span
      data-slot="alert-icon"
      aria-hidden="true"
      class={cn(
        "col-start-1 row-start-1 mt-0.5 text-(--alert-accent)",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        local.class,
      )}
      {...rest}
    />
  );
}

export type AlertTitleProps = ComponentProps<"div">;

/** Заголовок сообщения — единственная жирная строка блока. */
export function AlertTitle(props: AlertTitleProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="alert-title"
      class={cn("col-start-2 row-start-1 text-sm font-bold tracking-[0.02em]", local.class)}
      {...rest}
    />
  );
}

export type AlertDescriptionProps = ComponentProps<"div">;

/** Пояснение под заголовком: приглушённый текст, вторая строка. */
export function AlertDescription(props: AlertDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="alert-description"
      class={cn("col-start-2 row-start-2 text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

export type AlertActionProps = ComponentProps<"div">;

/**
 * Действие в правом верхнем углу. Отступ слева задаётся здесь, а не гэпом
 * сетки: иначе в раскладке без иконки между текстом и действием появлялась
 * бы двойная пустота.
 *
 * В контейнере уже 22rem действие переезжает под описание и выравнивается по
 * левому краю — так текст остаётся широкой колонкой, а не «лентой».
 */
export function AlertAction(props: AlertActionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="alert-action"
      class={cn(
        "col-start-3 row-start-1 ms-3 flex items-center gap-2 justify-self-end",
        "@max-[22rem]:col-start-2 @max-[22rem]:row-start-3 @max-[22rem]:ms-0 @max-[22rem]:mt-1 @max-[22rem]:justify-self-start",
        local.class,
      )}
      {...rest}
    />
  );
}
