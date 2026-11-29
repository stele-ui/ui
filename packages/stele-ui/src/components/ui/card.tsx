import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";

/**
 * Карточка — базовая поверхность кита: `--card` на фоне `--background`,
 * hairline-граница, радиус 4px, без тени.
 *
 * Граница по умолчанию прозрачная и проявляется на hover (`card-hover`) —
 * так сетка карточек не «звенит» лишними линиями, но отзывается на наведение.
 * Для статичных панелей используйте `variant="bordered"`.
 */
export function Card(
  props: ComponentProps<"div"> & {
    /** `plain` — без реакции на hover, `hover` — граница на наведении, `bordered` — граница всегда. */
    variant?: "plain" | "hover" | "bordered";
  },
) {
  const [local, rest] = splitProps(props, ["class", "variant"]);

  return (
    <div
      data-slot="card"
      class={cn(
        "flex flex-col rounded-md border border-transparent bg-card text-card-foreground",
        "transition-colors duration-base ease-out",
        local.variant === "hover" && "hover:border-border-hover",
        local.variant === "bordered" && "border-border",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Шапка карточки: заголовок, описание и действие справа. */
export function CardHeader(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="card-header"
      class={cn("grid gap-1 p-4 has-data-[slot=card-action]:grid-cols-[1fr_auto]", local.class)}
      {...rest}
    />
  );
}

/** Заголовок карточки: Inter 14px/700, цвет как у h1. */
export function CardTitle(props: ComponentProps<"h3">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <h3
      data-slot="card-title"
      class={cn("text-sm font-bold tracking-[0.02em] text-card-foreground", local.class)}
      {...rest}
    />
  );
}

/** Приглушённое описание под заголовком. */
export function CardDescription(props: ComponentProps<"p">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <p
      data-slot="card-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

/** Действие в правом верхнем углу шапки. */
export function CardAction(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="card-action"
      class={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", local.class)}
      {...rest}
    />
  );
}

/** Тело карточки. */
export function CardContent(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);
  return <div data-slot="card-content" class={cn("p-4 pt-0", local.class)} {...rest} />;
}

/** Подвал карточки: действия, ссылки, метаданные. */
export function CardFooter(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="card-footer"
      class={cn("flex items-center gap-2 p-4 pt-0", local.class)}
      {...rest}
    />
  );
}
