import {
  For,
  Show,
  createEffect,
  createSignal,
  splitProps,
  type ComponentProps,
} from "solid-js";
import { Checkbox } from "@kobalte/core/checkbox";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Minus,
} from "lucide-solid";
import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  createTable,
  flexRender,
  functionalUpdate,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  type Column,
  type ColumnDef,
  type Header,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/solid-table";
import { Button } from "./button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";
import { cn } from "../../lib/cn";

/**
 * Возможности таблицы данных: сортировка по клику, выбор строк, пагинация.
 * Набор статический — так TanStack строит строго типизированный экземпляр
 * и не тянет в бандл неиспользованные возможности.
 */
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  rowSelectionFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
});

export type DataTableFeatures = typeof dataTableFeatures;

/** Колонка таблицы данных. */
export type DataTableColumn<TData extends RowData> = ColumnDef<DataTableFeatures, TData>;

/** Хелпер для описания колонок с выводом типов из модели данных. */
export function createDataTableColumns<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>();
}

export type DataTableProps<TData extends RowData> = Omit<ComponentProps<"div">, "children"> & {
  /** Строки. Меняется ссылка — таблица пересчитывает модель. */
  data: TData[];
  /** Описание колонок. */
  columns: DataTableColumn<TData>[];
  /** Строк на странице. `0` отключает пагинацию. */
  pageSize?: number;
  /** Колонка с чекбоксами выбора строк. */
  selectable?: boolean;
  /** Загрузка: вместо строк рисуется скелетон. */
  loading?: boolean;
  /** Сколько строк-заглушек показывать при загрузке. */
  loadingRows?: number;
  /** Текст пустого состояния. */
  emptyMessage?: string;
  /** Подпись таблицы для скринридера. */
  caption?: string;
  /** Идентификатор строки: нужен, чтобы выбор пережил сортировку. */
  getRowId?: (row: TData) => string;
  /** Доступное имя чекбокса строки. */
  getRowLabel?: (row: TData) => string;
  /** Текущий выбор строк. */
  onSelectionChange?: (rows: TData[]) => void;
  class?: string;
};

const CHECKBOX_CONTROL_CLASS = [
  "flex size-4 shrink-0 items-center justify-center rounded-xs border border-border bg-card",
  "text-primary-foreground transition-colors duration-fast ease-out",
  "data-[checked]:border-primary data-[checked]:bg-primary data-[indeterminate]:border-primary data-[indeterminate]:bg-primary",
  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
].join(" ");

/** Мобильная карточка: та же разметка, другая раскладка — как в референсе. */
const ROW_CLASS = [
  "max-md:mb-2.5 max-md:block max-md:h-auto max-md:rounded-md max-md:border max-md:border-border",
  "max-md:bg-card max-md:p-3.5 max-md:last:mb-0",
].join(" ");

const CELL_CLASS = [
  "max-md:flex max-md:h-auto max-md:items-baseline max-md:justify-between max-md:gap-3",
  "max-md:border-0 max-md:px-0 max-md:py-1.5",
].join(" ");

/** Заголовок колонки словами — для подписи ячейки на мобильных. */
function columnLabel<TData extends RowData>(
  column: Column<DataTableFeatures, TData, unknown>,
): string {
  const header = column.columnDef.header;
  if (typeof header === "string") return header;
  const meta = column.columnDef.meta as { label?: string } | undefined;
  return meta?.label ?? "";
}

/** Направление сортировки колонки в терминах ARIA. */
function ariaSortOf<TData extends RowData>(
  header: Header<DataTableFeatures, TData, unknown>,
): "ascending" | "descending" | "none" | undefined {
  if (!header.column.getCanSort()) return undefined;
  const sorted = header.column.getIsSorted();
  if (sorted === "asc") return "ascending";
  if (sorted === "desc") return "descending";
  return "none";
}

/**
 * Таблица данных: обёртка над `@tanstack/solid-table`.
 *
 * Сортировка — кнопкой в шапке (состояние уходит в `aria-sort`), выбор строк —
 * чекбоксами с неопределённым состоянием в шапке, пагинация — в подвале.
 * До 768px строки становятся карточками, а `thead` остаётся в дереве
 * доступности как `sr-only`: скринридер по-прежнему связывает ячейки с
 * названиями колонок.
 *
 * @example
 * ```tsx
 * const columns: DataTableColumn<Person>[] = [
 *   { accessorKey: "name", header: "Имя" },
 *   { accessorKey: "role", header: "Роль" },
 * ];
 * <DataTable data={people} columns={columns} selectable />
 * ```
 */
export function DataTable<TData extends RowData>(props: DataTableProps<TData>) {
  const [local, rest] = splitProps(props, [
    "class",
    "data",
    "columns",
    "pageSize",
    "selectable",
    "loading",
    "loadingRows",
    "emptyMessage",
    "caption",
    "getRowId",
    "getRowLabel",
    "onSelectionChange",
  ]);

  const [sorting, setSorting] = createSignal<SortingState>([]);
  const [rowSelection, setRowSelection] = createSignal<RowSelectionState>({});
  const [pagination, setPagination] = createSignal<PaginationState>({
    pageIndex: 0,
    pageSize: local.pageSize ?? 10,
  });

  const table = createTable({
    features: dataTableFeatures,
    columns: local.columns,
    get data() {
      return local.data;
    },
    get state() {
      return {
        sorting: sorting(),
        rowSelection: rowSelection(),
        pagination: pagination(),
      };
    },
    onSortingChange: (updater) => setSorting((previous) => functionalUpdate(updater, previous)),
    onRowSelectionChange: (updater) =>
      setRowSelection((previous) => functionalUpdate(updater, previous)),
    onPaginationChange: (updater) =>
      setPagination((previous) => functionalUpdate(updater, previous)),
    enableRowSelection: local.selectable ?? false,
    getRowId: local.getRowId,
  });

  createEffect(() => {
    const nextPageSize = local.pageSize ?? 10;
    setPagination((previous) =>
      previous.pageSize === nextPageSize
        ? previous
        : { pageIndex: 0, pageSize: nextPageSize },
    );
  });

  createEffect(() => {
    // Подписка на срез состояния: колбэк получает актуальный выбор.
    rowSelection();
    const rows = table.getSelectedRowModel().rows.map((row) => row.original);
    local.onSelectionChange?.(rows);
  });

  const paginated = () => (local.pageSize ?? 10) > 0;
  const pageCount = () => Math.max(table.getPageCount(), 1);
  const visibleColumnCount = () => table.getAllLeafColumns().length + (local.selectable ? 1 : 0);

  const rowLabel = (row: TData, index: number) => local.getRowLabel?.(row) ?? `Строку ${index + 1}`;

  return (
    <div data-slot="data-table" class={cn("w-full", local.class)} {...rest}>
      <Table class="max-md:block">
        <Show when={local.caption}>
          <TableCaption class="mt-0 py-2.5">{local.caption}</TableCaption>
        </Show>
        <TableHeader class="max-md:sr-only">
          <For each={table.getHeaderGroups()}>
            {(headerGroup) => (
              <TableRow class="hover:bg-transparent">
                <Show when={local.selectable}>
                  <TableHead class="w-10 px-3">
                    <Checkbox
                      checked={table.getIsAllPageRowsSelected()}
                      indeterminate={table.getIsSomePageRowsSelected()}
                      onChange={(checked) => table.toggleAllPageRowsSelected(checked)}
                    >
                      <Checkbox.Input aria-label="Выбрать все строки" class="peer sr-only" />
                      <Checkbox.Control class={CHECKBOX_CONTROL_CLASS}>
                        <Checkbox.Indicator>
                          {table.getIsSomePageRowsSelected() ? (
                            <Minus class="size-3" aria-hidden="true" />
                          ) : (
                            <Check class="size-3" aria-hidden="true" />
                          )}
                        </Checkbox.Indicator>
                      </Checkbox.Control>
                    </Checkbox>
                  </TableHead>
                </Show>

                <For each={headerGroup.headers}>
                  {(header) => (
                    <TableHead colSpan={header.colSpan} aria-sort={ariaSortOf(header)}>
                      <Show when={!header.isPlaceholder}>
                        <Show
                          when={header.column.getCanSort()}
                          fallback={flexRender(header.column.columnDef.header, header.getContext())}
                        >
                          <button
                            type="button"
                            data-slot="data-table-sort"
                            class="-mx-2 inline-flex items-center gap-1.5 rounded-xs px-2 py-1 text-left transition-colors duration-fast ease-out hover:text-foreground"
                            onClick={(event) => header.column.getToggleSortingHandler()?.(event)}
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            <Show
                              when={header.column.getIsSorted()}
                              fallback={
                                <ChevronsUpDown
                                  class="size-4 shrink-0 text-muted-foreground"
                                  aria-hidden="true"
                                />
                              }
                            >
                              {header.column.getIsSorted() === "asc" ? (
                                <ArrowUp class="size-4 shrink-0" aria-hidden="true" />
                              ) : (
                                <ArrowDown class="size-4 shrink-0" aria-hidden="true" />
                              )}
                            </Show>
                          </button>
                        </Show>
                      </Show>
                    </TableHead>
                  )}
                </For>
              </TableRow>
            )}
          </For>
        </TableHeader>

        <TableBody class="max-md:block">
          <Show when={local.loading}>
            <For each={Array.from({ length: local.loadingRows ?? 3 })}>
              {() => (
                <TableRow class={cn("hover:bg-transparent", ROW_CLASS)}>
                  <Show when={local.selectable}>
                    <TableCell class={cn("w-10", CELL_CLASS)}>
                      <span class="block size-4 animate-pulse rounded-xs bg-muted" />
                    </TableCell>
                  </Show>
                  <For each={table.getAllLeafColumns()}>
                    {() => (
                      <TableCell class={CELL_CLASS}>
                        <span class="block h-3.5 w-3/4 animate-pulse rounded-xs bg-muted" />
                      </TableCell>
                    )}
                  </For>
                </TableRow>
              )}
            </For>
          </Show>

          <Show when={!local.loading && table.getRowModel().rows.length === 0}>
            <TableRow class={cn("hover:bg-transparent", ROW_CLASS)}>
              <TableCell
                colSpan={visibleColumnCount()}
                class={cn("h-24 text-center text-muted-foreground", CELL_CLASS)}
              >
                {local.emptyMessage ?? "Ничего не найдено"}
              </TableCell>
            </TableRow>
          </Show>

          <For each={local.loading ? [] : table.getRowModel().rows}>
            {(row) => (
              <TableRow
                data-slot="data-table-row"
                data-state={row.getIsSelected() ? "selected" : undefined}
                class={ROW_CLASS}
              >
                <Show when={local.selectable}>
                  <TableCell class={cn("w-10", CELL_CLASS)}>
                    <Checkbox
                      checked={row.getIsSelected()}
                      onChange={(checked) => row.toggleSelected(checked)}
                    >
                      <Checkbox.Input
                        aria-label={`Выбрать ${rowLabel(row.original, row.index)}`}
                        class="peer sr-only"
                      />
                      <Checkbox.Control class={CHECKBOX_CONTROL_CLASS}>
                        <Checkbox.Indicator>
                          <Check class="size-3" aria-hidden="true" />
                        </Checkbox.Indicator>
                      </Checkbox.Control>
                    </Checkbox>
                  </TableCell>
                </Show>

                <For each={row.getAllCells()}>
                  {(cell) => {
                    const label = () => columnLabel(cell.column);
                    return (
                      <TableCell class={CELL_CLASS} data-label={label() || undefined}>
                        <Show when={label()}>
                          <span
                            data-slot="data-table-cell-label"
                            class="label-mono hidden shrink-0 max-md:inline"
                          >
                            {label()}
                          </span>
                        </Show>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    );
                  }}
                </For>
              </TableRow>
            )}
          </For>
        </TableBody>
      </Table>

      <Show when={paginated()}>
        <div
          data-slot="data-table-pagination"
          class="flex flex-wrap items-center justify-between gap-3 border-t border-border px-3 py-3"
        >
          <p class="text-sm text-muted-foreground">
            <Show
              when={local.selectable}
              fallback={
                <>
                  Всего строк: <span class="mono">{local.data.length}</span>
                </>
              }
            >
              Выбрано <span class="mono">{table.getSelectedRowModel().rows.length}</span> из{" "}
              <span class="mono">{local.data.length}</span>
            </Show>
          </p>

          {/* Одна страница — не повод показывать листалку: счётчик строк полезен,
              а две заведомо недоступные стрелки только шумят. */}
          <Show when={pageCount() > 1}>
            <div class="flex items-center gap-2">
              <span class="text-sm text-muted-foreground">
                Страница <span class="mono">{pagination().pageIndex + 1}</span> из{" "}
                <span class="mono">{pageCount()}</span>
              </span>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Предыдущая страница"
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              >
                <ChevronLeft aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="Следующая страница"
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
              >
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
          </Show>
        </div>
      </Show>
    </div>
  );
}
