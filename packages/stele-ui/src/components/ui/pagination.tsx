import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { Pagination as KobaltePagination } from "@kobalte/core/pagination";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-solid";
import { cn } from "../../lib/cn";

/** Кнопка страницы: квадрат 32×32, текущая — инвертированная. */
const pageButtonClass = cn(
  "inline-flex size-icon-btn items-center justify-center rounded-xs border border-transparent",
  "font-sans text-sm text-muted-foreground transition-colors duration-base ease-out",
  "hover:bg-accent hover:text-foreground",
  "disabled:pointer-events-none disabled:opacity-50",
  "data-[current]:bg-primary data-[current]:text-primary-foreground data-[current]:hover:bg-primary",
);

export type PaginationProps = Omit<
  ComponentProps<typeof KobaltePagination>,
  "itemComponent" | "ellipsisComponent" | "children"
> & {
  /** Всего страниц. */
  count: number;
  /** Текущая страница (1-based), если состояние контролируемое. */
  page?: number;
  /** Стартовая страница для неконтролируемого режима. */
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Сколько страниц показывать слева и справа от текущей. */
  siblingCount?: number;
  /** Своя разметка вместо «назад / номера / вперёд». */
  children?: JSX.Element;
  /** Подписи для локализации. */
  labels?: {
    /** `aria-label` навигации. */
    navigation?: string;
    previous?: string;
    next?: string;
    /** Скрытая подпись у многоточия. */
    ellipsis?: string;
    /** `aria-label` для кнопки конкретной страницы (по умолчанию `` (p) => `Страница ${p}` ``). */
    page?: (page: number) => string;
  };
};

/**
 * Постраничная навигация. Разметку и усечение диапазона многоточием считает
 * Kobalte, оформление — кита: `<nav aria-label="Пагинация">`, текущая
 * страница помечена `aria-current="page"`.
 *
 * Корень задаёт вид своему `<ul>` потомку: Kobalte строит список сам, а
 * маркеры и отступы списка в текстовом контейнере (`.prose`) дали бы точки
 * слева от номеров — они гасятся здесь, а не в разметке потребителя.
 *
 * @example
 * ```tsx
 * const [page, setPage] = createSignal(4);
 * <Pagination count={20} page={page()} onPageChange={setPage} />
 * ```
 */
export function Pagination(props: PaginationProps) {
  const [local, rest] = splitProps(props, ["class", "labels", "children"]);

  return (
    <KobaltePagination
      data-slot="pagination"
      aria-label={local.labels?.navigation ?? "Пагинация"}
      class={cn(
        // Kobalte оборачивает содержимое в <ul>, поэтому строку собираем
        // селектором по прямому потомку.
        "flex justify-center",
        "[&>ul]:m-0 [&>ul]:flex [&>ul]:list-none [&>ul]:flex-wrap [&>ul]:items-center [&>ul]:gap-1 [&>ul]:p-0",
        "[&>ul>li]:m-0 [&>ul>li]:list-none",
        local.class,
      )}
      itemComponent={(item) => (
        <PaginationItem
          page={item.page}
          aria-label={local.labels?.page ? local.labels.page(item.page) : `Страница ${item.page}`}
        >
          {item.page}
        </PaginationItem>
      )}
      ellipsisComponent={() => <PaginationEllipsis label={local.labels?.ellipsis} />}
      {...rest}
    >
      <Show
        when={local.children}
        fallback={
          <>
            <PaginationPrevious>{local.labels?.previous}</PaginationPrevious>
            <PaginationItems />
            <PaginationNext>{local.labels?.next}</PaginationNext>
          </>
        }
      >
        {local.children}
      </Show>
    </KobaltePagination>
  );
}

/** Набор номеров страниц с усечением. */
export function PaginationItems() {
  return <KobaltePagination.Items />;
}

export type PaginationItemProps = ComponentProps<typeof KobaltePagination.Item>;

/** Кнопка одной страницы. */
export function PaginationItem(props: PaginationItemProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <KobaltePagination.Item
      data-slot="pagination-item"
      class={cn(pageButtonClass, local.class)}
      {...rest}
    />
  );
}

/** Кнопка «назад». Доступное имя — из содержимого или `aria-label`. */
export function PaginationPrevious(
  props: ComponentProps<typeof KobaltePagination.Previous> & { children?: JSX.Element },
) {
  const [local, rest] = splitProps(props, ["class", "children"]);
  return (
    <KobaltePagination.Previous
      data-slot="pagination-previous"
      class={cn(pageButtonClass, "w-auto gap-1 px-2.5", local.class)}
      {...rest}
    >
      <ChevronLeft class="size-4 shrink-0" aria-hidden="true" />
      <Show when={local.children} fallback="Назад">
        {local.children}
      </Show>
    </KobaltePagination.Previous>
  );
}

/** Кнопка «вперёд». */
export function PaginationNext(
  props: ComponentProps<typeof KobaltePagination.Next> & { children?: JSX.Element },
) {
  const [local, rest] = splitProps(props, ["class", "children"]);
  return (
    <KobaltePagination.Next
      data-slot="pagination-next"
      class={cn(pageButtonClass, "w-auto gap-1 px-2.5", local.class)}
      {...rest}
    >
      <Show when={local.children} fallback="Вперёд">
        {local.children}
      </Show>
      <ChevronRight class="size-4 shrink-0" aria-hidden="true" />
    </KobaltePagination.Next>
  );
}

export type PaginationEllipsisProps = ComponentProps<typeof KobaltePagination.Ellipsis> & {
  /** Скрытая подпись для скринридера. */
  label?: string;
};

/** Многоточие вместо пропущенного диапазона. */
export function PaginationEllipsis(props: PaginationEllipsisProps) {
  const [local, rest] = splitProps(props, ["class", "label"]);
  return (
    <KobaltePagination.Ellipsis
      data-slot="pagination-ellipsis"
      class={cn(
        "inline-flex size-icon-btn items-center justify-center text-muted-foreground",
        local.class,
      )}
      {...rest}
    >
      <MoreHorizontal class="size-4" aria-hidden="true" />
      <span class="sr-only">{local.label ?? "Пропущенные страницы"}</span>
    </KobaltePagination.Ellipsis>
  );
}
