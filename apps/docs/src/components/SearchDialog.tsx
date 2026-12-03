import {
  createEffect,
  createMemo,
  createResource,
  createSignal,
  createUniqueId,
  For,
  onCleanup,
  onMount,
  Show,
  type JSX,
} from "solid-js";

import { CornerDownLeft, Search } from "lucide-solid";

import { cn } from "@stele-ui/ui";

import { currentLocale, translate, type Locale, type UiKey } from "../lib/i18n";
import {
  prepareSearchPages,
  searchDocumentation,
  searchIndexHref,
  type SearchPage,
} from "../lib/search";
import { Dialog, DialogTrigger } from "./Dialog";

function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

export type SearchDialogProps = {
  locale: Locale;
  class?: string;
};

export function SearchDialog(props: SearchDialogProps): JSX.Element {
  const [open, setOpen] = createSignal(false);
  const [opened, setOpened] = createSignal(false);
  const [query, setQuery] = createSignal("");
  const [cursor, setCursor] = createSignal(0);
  const [locale, setLocale] = createSignal(props.locale);
  const t = (key: UiKey) => translate(locale(), key);

  const listId = createUniqueId();
  const optionId = (index: number) => `${listId}-${index}`;
  let inputRef: HTMLInputElement | undefined;

  const [index, { refetch }] = createResource(
    () => opened() && searchIndexHref(locale()),
    async (url) => {
      try {
        const response = await fetch(url);
        if (response.ok) return prepareSearchPages((await response.json()) as SearchPage[]);
      } catch {
        // Ошибка загрузки показывается в диалоге, чтобы поиск можно было повторить.
      }
      return null;
    },
  );
  const results = createMemo(() => searchDocumentation(index() ?? [], query(), locale()));
  const status = () =>
    index.loading ? "search.loading" : index() === null ? "search.failed" : "search.empty";

  createEffect(() => {
    if (open()) {
      setOpened(true);
      setQuery("");
      setCursor(0);
    }
  });

  onMount(() => {
    setLocale(currentLocale());

    const onKeydown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.repeat) return;
      if (
        !open() &&
        event.target instanceof Element &&
        event.target.closest('[aria-modal="true"]')
      ) {
        return;
      }

      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        !event.shiftKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setOpen((value) => !value);
        return;
      }

      // `/` Opens a search like a regular dock, but does not interfere with the introduction of the text.
      if (event.key === "/" && !isEditable(event.target)) {
        event.preventDefault();
        setOpen(true);
      }
    };

    window.addEventListener("keydown", onKeydown);
    onCleanup(() => window.removeEventListener("keydown", onKeydown));
  });

  const move = (delta: number) => {
    const count = results().length;
    if (count === 0) return;
    const next = (cursor() + delta + count) % count;
    setCursor(next);
    document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
  };

  const onListKeydown = (event: KeyboardEvent) => {
    if (event.isComposing) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "Enter") {
      const selected = results()[cursor()];
      if (selected) {
        event.preventDefault();
        window.location.assign(selected.href);
      }
    }
  };

  return (
    <>
      <DialogTrigger
        open={open}
        onToggle={() => setOpen((value) => !value)}
        label={t("search.trigger")}
        aria-keyshortcuts="Meta+K Control+K"
        data-i18n-attr="aria-label:search.trigger"
        class={cn(
          "flex h-control-sm items-center gap-2 rounded-md border border-border bg-card px-2.5",
          "text-sm text-muted-foreground transition-colors duration-fast",
          "hover:border-border-hover hover:text-foreground",
          "lg:w-52 lg:pe-0 xl:w-60",
          props.class,
        )}
      >
        <Search class="size-4 shrink-0" aria-hidden="true" />
        <span class="hidden lg:inline" data-i18n="search.open">
          {t("search.open")}
        </span>
        <kbd class="mono ms-auto hidden h-full shrink-0 items-center rounded-e-sm border-s border-border bg-surface px-2.5 text-sm lg:flex">
          ⌘K
        </kbd>
      </DialogTrigger>

      <Dialog
        open={open()}
        onClose={() => setOpen(false)}
        label={t("search.dialog")}
        initialFocus={() => inputRef}
        class="left-1/2 top-[10vh] w-[min(640px,calc(100vw-32px))] -translate-x-1/2 overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-overlay"
      >
        <div class="flex items-center gap-2 border-b border-border px-3">
          <Search class="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query()}
            onInput={(event) => {
              setCursor(0);
              setQuery(event.currentTarget.value);
              const list = document.getElementById(listId);
              if (list) list.scrollTop = 0;
            }}
            onKeyDown={onListKeydown}
            placeholder={t("search.placeholder")}
            aria-label={t("search.query")}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={results().length > 0}
            aria-controls={listId}
            aria-activedescendant={results().length ? optionId(cursor()) : undefined}
            class="h-control-lg w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>

        <ul
          id={listId}
          role="listbox"
          aria-label={t("search.results")}
          hidden={results().length === 0}
          class="max-h-[min(20rem,55dvh)] overflow-y-auto p-1"
        >
          <For each={results()}>
            {(item, index) => (
              <li id={optionId(index())} role="option" aria-selected={cursor() === index()}>
                <a
                  href={item.href}
                  data-slot="search-result"
                  class={cn(
                    "flex items-center justify-between gap-3 rounded-md px-3 py-2 transition-colors duration-fast",
                    cursor() === index() ? "bg-accent text-accent-foreground" : "text-foreground",
                  )}
                  onMouseEnter={() => setCursor(index())}
                  onFocus={() => setCursor(index())}
                >
                  <span class="flex min-w-0 flex-col">
                    <span class="line-clamp-2 text-sm font-medium [overflow-wrap:anywhere]">
                      {item.label}
                    </span>
                    <span class="line-clamp-2 text-sm text-muted-foreground [overflow-wrap:anywhere]">
                      {item.snippet || item.groupTitle}
                    </span>
                  </span>
                  <span class="label-mono hidden max-w-36 shrink-0 text-right sm:block">
                    {item.groupTitle}
                  </span>
                </a>
              </li>
            )}
          </For>
        </ul>

        <Show when={results().length === 0}>
          <div class="px-3 py-5 text-center text-sm text-muted-foreground">
            <p role="status">{t(status())}</p>
            <Show when={index() === null && !index.loading}>
              <button
                type="button"
                class="mt-2 min-h-control-sm px-2 text-sm text-foreground underline"
                onClick={() => {
                  inputRef?.focus();
                  void refetch();
                }}
              >
                {t("search.retry")}
              </button>
            </Show>
          </div>
        </Show>

        <div class="flex items-center justify-between gap-3 border-t border-border px-3 py-2">
          <span class="label-mono">{t("search.hints")}</span>
          <Show when={results().length > 0}>
            <span class="label-mono inline-flex items-center gap-1">
              <CornerDownLeft class="size-4" aria-hidden="true" />
              {results().length}
            </span>
          </Show>
        </div>
      </Dialog>
    </>
  );
}
