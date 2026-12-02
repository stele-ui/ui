import { mergeProps, splitProps, type ComponentProps } from "solid-js";
import { Breadcrumbs } from "@kobalte/core/breadcrumbs";
import { ChevronRight, MoreHorizontal } from "lucide-solid";
import { cn } from "../../lib/cn";

export type BreadcrumbProps = ComponentProps<"nav">;
export type BreadcrumbListProps = ComponentProps<"ol"> & {
  /** Перенос пунктов либо прокрутка цепочки в одну строку. */
  variant?: "wrap" | "scroll";
};
export type BreadcrumbItemProps = ComponentProps<"li">;

/**
 * Хлебные крошки — `<nav>` + `<ol>`. Семантику навигации даёт Kobalte
 * (`Breadcrumbs.Root`), разметку списка и ссылок держим свою: пункты должны
 * быть настоящими `<li>` и `<a>`, а последний — `aria-current="page"`.
 *
 * @example
 * ```tsx
 * <Breadcrumb>
 *   <BreadcrumbList>
 *     <BreadcrumbItem><BreadcrumbLink href="/">Главная</BreadcrumbLink></BreadcrumbItem>
 *     <BreadcrumbSeparator />
 *     <BreadcrumbItem><BreadcrumbPage>Компоненты</BreadcrumbPage></BreadcrumbItem>
 *   </BreadcrumbList>
 * </Breadcrumb>
 * ```
 */
export function Breadcrumb(props: BreadcrumbProps) {
  const merged = mergeProps({ "aria-label": "Хлебные крошки" }, props);
  const [local, rest] = splitProps(merged, ["class"]);

  return (
    <Breadcrumbs
      data-slot="breadcrumb"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

/**
 * Список крошек: строка с переносом, без маркеров и отступов списка.
 *
 * `list-none` и `p-0` стоят здесь не для красоты: крошки попадают в текстовые
 * контейнеры (`.prose`, статьи), где `<ol>` получает маркеры и
 * `padding-inline-start` из типографики родителя.
 *
 * Перенос держится на трёх правилах: список переносится сам (`flex-wrap`),
 * пункт может сжаться (`min-w-0 max-w-full`), а текст пункта рвётся по буквам
 * (`wrap-anywhere`) — иначе одно длинное слово вроде адреса страницы
 * вытолкнуло бы всю цепочку за контейнер.
 */
export function BreadcrumbList(props: BreadcrumbListProps) {
  const [local, rest] = splitProps(props, ["class", "variant"]);
  const scroll = () => local.variant === "scroll";
  return (
    <ol
      data-slot="breadcrumb-list"
      data-variant={local.variant ?? "wrap"}
      tabIndex={scroll() ? 0 : undefined}
      class={cn(
        "flex list-none items-center gap-1.5 p-0 [&>li]:m-0",
        scroll()
          ? "min-w-0 max-w-full flex-nowrap overflow-x-auto overflow-y-hidden whitespace-nowrap [&>li]:max-w-none [&>li]:shrink-0"
          : "flex-wrap [&>li]:min-w-0 [&>li]:max-w-full",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Пункт крошек. */
export function BreadcrumbItem(props: BreadcrumbItemProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <li
      data-slot="breadcrumb-item"
      class={cn("inline-flex min-w-0 max-w-full items-center gap-1.5", local.class)}
      {...rest}
    />
  );
}

export type BreadcrumbLinkProps = ComponentProps<"a"> & {
  /** Пункт соответствует текущей странице — добавит `aria-current="page"`. */
  current?: boolean;
};

/**
 * Ссылка крошек. Последний пункт обычно не ссылка, а `BreadcrumbPage`:
 * ссылка на саму себя в навигации не нужна.
 */
export function BreadcrumbLink(props: BreadcrumbLinkProps) {
  const [local, rest] = splitProps(props, ["class", "current"]);

  return (
    <a
      data-slot="breadcrumb-link"
      aria-current={local.current ? "page" : undefined}
      class={cn(
        "min-w-0 rounded-xs underline-offset-[3px] wrap-anywhere transition-colors duration-fast ease-out",
        "hover:text-foreground hover:underline hover:decoration-muted-foreground",
        local.current && "font-bold text-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export type BreadcrumbPageProps = ComponentProps<"span">;

/** Текущая страница: не ссылка, а текст с `aria-current="page"`. */
export function BreadcrumbPage(props: BreadcrumbPageProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      class={cn("min-w-0 font-bold wrap-anywhere text-foreground", local.class)}
      {...rest}
    />
  );
}

export type BreadcrumbSeparatorProps = ComponentProps<"li">;

/** Разделитель между пунктами: декоративная иконка, скрытая от скринридеров. */
export function BreadcrumbSeparator(props: BreadcrumbSeparatorProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      class={cn("flex items-center text-muted-foreground", local.class)}
      {...rest}
    >
      {local.children ?? <ChevronRight class="size-4" aria-hidden="true" />}
    </li>
  );
}

export type BreadcrumbEllipsisProps = ComponentProps<"span"> & {
  /** Скрытая подпись для скринридера. */
  label?: string;
};

/**
 * Усечение длинной цепочки: «…» вместо середины пути. Это знак пропуска,
 * а не действие, — поэтому он не фокусируется и не объявляется ссылкой,
 * но у скринридера всё же есть текст «Пропущенные пункты»: путь не выглядит
 * оборванным. Подпись меняется пропом `label` — для другой локали.
 */
export function BreadcrumbEllipsis(props: BreadcrumbEllipsisProps) {
  const [local, rest] = splitProps(props, ["class", "label"]);
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      class={cn(
        "flex size-icon-btn items-center justify-center rounded-xs text-muted-foreground",
        local.class,
      )}
      {...rest}
    >
      <MoreHorizontal class="size-4" aria-hidden="true" />
      <span class="sr-only">{local.label ?? "Пропущенные пункты"}</span>
    </span>
  );
}
