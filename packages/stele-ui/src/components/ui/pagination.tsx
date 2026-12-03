import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { Pagination as KobaltePagination } from "@kobalte/core/pagination";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-solid";
import { cn } from "../../lib/cn";

/** Page button: square 32×32, current invert. */
const pageButtonClass = cn(
  "inline-flex size-icon-btn items-center justify-center rounded-xs border border-transparent",
  "font-sans text-sm text-muted-foreground transition-colors duration-base ease-out",
  "hover:bg-accent hover:text-foreground",
  "disabled:pointer-events-none disabled:opacity-50",
  "data-current:bg-primary data-current:text-primary-foreground data-current:hover:bg-primary",
);

export type PaginationProps = Omit<
  ComponentProps<typeof KobaltePagination>,
  "itemComponent" | "ellipsisComponent" | "children"
> & {
  /** All pages. */
  count: number;
  /** Current page (1-based) if controlled. */
  page?: number;
  /** Startup page for uncontrollable mode. */
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** How many pages are shown on the left and right of the current one. */
  siblingCount?: number;
  /** For back/number/first */
  children?: JSX.Element;
  /** Subscriptions for localization. */
  labels?: {
    /** `aria-label` Navigation. */
    navigation?: string;
    previous?: string;
    next?: string;
    /** Hidden signature is at the end of the line. */
    ellipsis?: string;
    /** `aria-label` for a page button (by default) `` (p) => `Page ${p}` ``). */
    page?: (page: number) => string;
  };
};

/**
 * Strange navigation
 * Kobalte, design is a library: `<nav aria-label="Pugging">`, current
 * Page marked `aria-current="page"`.
 *
 * The root gives its appearance `<ul>` The descendant: Kobalte builds the list himself, and
 * Markers and derogations in the list in the text container (`.prose`) i.e., give points
 * On the left of the rooms, they’re going to be out here, not in the consumer’s markings.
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
      aria-label={local.labels?.navigation ?? "Pugging"}
      class={cn(
        // Kobalte turns the contents into <ul>, so we’re going to collect the line
        // by the direct offspring.
        "flex justify-center",
        "[&>ul]:m-0 [&>ul]:flex [&>ul]:list-none [&>ul]:flex-wrap [&>ul]:items-center [&>ul]:gap-1 [&>ul]:p-0",
        "[&>ul>li]:m-0 [&>ul>li]:list-none",
        local.class,
      )}
      itemComponent={(item) => (
        <PaginationItem
          page={item.page}
          aria-label={local.labels?.page ? local.labels.page(item.page) : `Page ${item.page}`}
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

/** Scaling page numbers. */
export function PaginationItems() {
  return <KobaltePagination.Items />;
}

export type PaginationItemProps = ComponentProps<typeof KobaltePagination.Item>;

/** One page button. */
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

/** Back button. The name available is from the contents or `aria-label`. */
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
      <Show when={local.children} fallback="Back">
        {local.children}
      </Show>
    </KobaltePagination.Previous>
  );
}

/** The “go“ button. */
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
      <Show when={local.children} fallback="Next">
        {local.children}
      </Show>
      <ChevronRight class="size-4 shrink-0" aria-hidden="true" />
    </KobaltePagination.Next>
  );
}

export type PaginationEllipsisProps = ComponentProps<typeof KobaltePagination.Ellipsis> & {
  /** Hidden signature for the screenrider. */
  label?: string;
};

/** The lacerations instead of the missed range. */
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
      <span class="sr-only">{local.label ?? "Missing pages"}</span>
    </KobaltePagination.Ellipsis>
  );
}
