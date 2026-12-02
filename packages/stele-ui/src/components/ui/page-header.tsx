import { Show, For, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cn } from "../../lib/cn";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb";

/** Пункт хлебных крошек в шапке страницы. */
export type PageHeaderCrumb = {
  label: string;
  /** Ссылка. У последнего пункта её обычно нет — он и есть текущая страница. */
  href?: string;
};

export type PageHeaderProps = ComponentProps<"header"> & {
  /** `h1` страницы. */
  title: string;
  /** Пояснение под заголовком. */
  description?: string;
  /** Цепочка крошек; последняя всегда помечается `aria-current="page"`. */
  breadcrumbs?: PageHeaderCrumb[];
  /** Подпись `aria-label` для навигации хлебных крошек (по умолчанию `"Хлебные крошки"`). */
  breadcrumbLabel?: string;
  /** Действия справа: кнопки, переключатели, меню. */
  actions?: JSX.Element;
};

/**
 * Шапка страницы: крошки, `h1`, описание и действия.
 *
 * На широком экране действия уходят вправо, на мобильном вся шапка
 * складывается в колонку — иначе кнопки выдавливают заголовок.
 *
 * @example
 * ```tsx
 * <PageHeader
 *   title="Кнопка"
 *   description="Шесть вариантов, четыре размера"
 *   breadcrumbs={[{ label: "Компоненты", href: "/components" }, { label: "Button" }]}
 *   actions={<Button variant="primary">Скопировать</Button>}
 * />
 * ```
 */
export function PageHeader(props: PageHeaderProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "title",
    "description",
    "breadcrumbs",
    "breadcrumbLabel",
    "actions",
    "children",
  ]);

  return (
    <header
      data-slot="page-header"
      class={cn(
        "flex flex-col gap-4 border-b border-border pb-6",
        "md:flex-row md:items-start md:justify-between md:gap-6",
        local.class,
      )}
      {...rest}
    >
      <div data-slot="page-header-content" class="flex min-w-0 flex-col gap-2">
        <Show when={local.breadcrumbs && local.breadcrumbs.length > 0}>
          <Breadcrumb data-slot="page-header-breadcrumb" aria-label={local.breadcrumbLabel}>
            <BreadcrumbList>
              <For each={local.breadcrumbs}>
                {(crumb, index) => (
                  <>
                    <BreadcrumbItem>
                      <Show
                        when={crumb.href && index() < local.breadcrumbs!.length - 1}
                        fallback={<BreadcrumbPage>{crumb.label}</BreadcrumbPage>}
                      >
                        <BreadcrumbLink href={crumb.href}>{crumb.label}</BreadcrumbLink>
                      </Show>
                    </BreadcrumbItem>
                    <Show when={index() < local.breadcrumbs!.length - 1}>
                      <BreadcrumbSeparator />
                    </Show>
                  </>
                )}
              </For>
            </BreadcrumbList>
          </Breadcrumb>
        </Show>

        <h1
          data-slot="page-header-title"
          class="text-balance wrap-break-word text-2xl font-bold tracking-[-0.01em] text-foreground"
        >
          {local.title}
        </h1>

        <Show when={local.description}>
          <p
            data-slot="page-header-description"
            class="max-w-[70ch] wrap-break-word text-sm text-muted-foreground"
          >
            {local.description}
          </p>
        </Show>

        {local.children}
      </div>

      <Show when={local.actions}>
        <div
          data-slot="page-header-actions"
          class="flex shrink-0 flex-wrap items-center gap-2"
        >
          {local.actions}
        </div>
      </Show>
    </header>
  );
}
