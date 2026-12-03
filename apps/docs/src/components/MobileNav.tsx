import { createEffect, createSignal, For, onMount, Show, type JSX } from "solid-js";

import { ChevronRight, ExternalLink, Menu, X } from "lucide-solid";

import { cn } from "@stele-ui/ui";

import { currentLocale, translate, type Locale, type UiKey } from "../lib/i18n";
import { pathWithoutBase, type NavGroup, type NavLink } from "../lib/nav";
import { Dialog, DialogTrigger } from "./Dialog";

/* ────────────────────────────────────────────────────────────────────────────
   MOBILIZATION

   He goes to the left and he has the same sections and groups as the Sidebar on the desktop.
   Available on all screens already `lg` (< 1024px) where left side column
   Hidden.
   The list comes from Astro: the island doesn’t know about `registry.json`
   Nothing but the data that you’ve passed on, and it’s still thin
   The signature depends on it, not on links.

   Component without page in current language not reference: not to be entered,
   It is therefore shown in the usual text marked “at short notice“.

   Modularity (scape trap, Esc, lock the skull, return the focus)
   provides general `Dialog` The docs are the same as the ones on the doc. `components/Dialog.tsx`.
   ──────────────────────────────────────────────────────────────────────────── */

export type MobileNavProps = {
  groups: NavGroup[];
  links: NavLink[];
  /** The current path without tailslash is with the language segment. */
  path: string;
  locale: Locale;
  repoHref?: string;
  version?: string;
  class?: string;
};

export function MobileNav(props: MobileNavProps): JSX.Element {
  const [open, setOpen] = createSignal(false);
  /* Pip language, but 404 (one document in two languages) `<html lang>`
     The island’s signatures must match it. */
  const [locale, setLocale] = createSignal(props.locale);
  const t = (key: UiKey) => translate(locale(), key);
  let navRef: HTMLElement | undefined;

  onMount(() => setLocale(currentLocale()));

  createEffect(() => {
    if (!open()) return;
    requestAnimationFrame(() => {
      const current = navRef?.querySelector<HTMLElement>('[aria-current="page"]');
      current?.scrollIntoView({ block: "center" });
    });
  });

  const isActive = (href: string) => props.path === pathWithoutBase(href);
  const isSectionActive = (href: string) => {
    const section = pathWithoutBase(href);
    return props.path === section || props.path.startsWith(`${section}/`);
  };

  return (
    <>
      <DialogTrigger
        open={open}
        onToggle={() => setOpen((value) => !value)}
        label={t("mobile.open")}
        data-i18n-attr="aria-label:mobile.open"
        class={cn("icon-btn lg:hidden", props.class)}
      >
        <Menu class="size-4" aria-hidden="true" />
      </DialogTrigger>

      <Dialog
        open={open()}
        onClose={() => setOpen(false)}
        label={t("mobile.dialog")}
        class="inset-y-0 left-0 flex w-[min(320px,calc(100vw-48px))] flex-col border-r border-border bg-background shadow-overlay lg:hidden"
      >
        <div class="flex h-header shrink-0 items-center justify-between border-b border-border px-4">
          <div class="flex items-baseline gap-2">
            <span class="text-sm font-bold tracking-tight">Stele UI</span>
            <Show when={props.version}>
              <span class="label-mono">v{props.version}</span>
            </Show>
          </div>
          <button
            type="button"
            class="icon-btn"
            aria-label={t("mobile.close")}
            onClick={() => setOpen(false)}
          >
            <X class="size-4" aria-hidden="true" />
          </button>
        </div>

        <nav
          ref={navRef}
          class="flex-1 overflow-y-auto px-2 py-4"
          aria-label={t("mobile.nav")}
          onClick={(event) => {
            if ((event.target as HTMLElement | null)?.closest("a")) {
              setOpen(false);
            }
          }}
        >
          <div class="px-3 pb-1.5">
            <span class="label-mono">{t("sidebar.sections")}</span>
          </div>
          <ul class="flex flex-col gap-0.5">
            <For each={props.links}>
              {(link) => (
                <li>
                  <a
                    href={link.href}
                    aria-current={isSectionActive(link.href) ? "page" : undefined}
                    class={cn(
                      "flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors duration-fast",
                      isSectionActive(link.href)
                        ? "bg-secondary font-medium text-secondary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    <span>{link.label}</span>
                    <ChevronRight class="size-4 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              )}
            </For>
          </ul>

          <For each={props.groups}>
            {(group) => (
              <section class="mt-6">
                <h2 class="label-mono flex items-baseline justify-between gap-2 px-3 pb-1.5">
                  <span>{group.shortTitle}</span>
                  <span class="mono text-muted-foreground">{group.components.length}</span>
                </h2>
                <ul class="flex flex-col gap-0.5">
                  <For each={group.components}>
                    {(component) => (
                      <li>
                        {component.documented ? (
                          <a
                            href={component.href}
                            aria-current={isActive(component.href) ? "page" : undefined}
                            class={cn(
                              "flex items-center justify-between gap-2 rounded-md px-3 py-1.5 text-sm transition-colors duration-fast",
                              isActive(component.href)
                                ? "bg-secondary font-medium text-secondary-foreground"
                                : "text-muted-foreground hover:bg-accent hover:text-foreground",
                            )}
                          >
                            <span class="truncate">{component.label}</span>
                          </a>
                        ) : (
                          <span class="flex items-center justify-between gap-2 rounded-md px-3 py-1.5 text-sm text-muted-foreground">
                            <span class="truncate">{component.label}</span>
                            <span class="label-mono shrink-0">{t("common.soon")}</span>
                          </span>
                        )}
                      </li>
                    )}
                  </For>
                </ul>
              </section>
            )}
          </For>
        </nav>

        <Show when={props.repoHref}>
          <div class="shrink-0 border-t border-border px-4 py-3">
            <a
              href={props.repoHref}
              target="_blank"
              rel="noopener noreferrer"
              class="flex items-center justify-between rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors duration-fast hover:bg-accent hover:text-foreground"
            >
              <span>{t("footer.repo")}</span>
              <ExternalLink class="size-4 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </Show>
      </Dialog>
    </>
  );
}
