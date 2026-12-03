import type { ParentProps } from "solid-js";

export function BlockHeader(props: ParentProps<{ brand: string; section: string }>) {
  return (
    <header class="flex min-h-header flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border bg-card px-3 py-2 sm:px-5">
      <div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <span aria-hidden="true" class="grid size-7 shrink-0 place-items-center rounded-xs bg-primary font-mono text-primary-foreground">
          {props.brand[0]}
        </span>
        <span class="font-bold">{props.brand}</span>
        <span aria-hidden="true" class="text-muted-foreground">/</span>
        <span class="text-muted-foreground">{props.section}</span>
      </div>
      {props.children}
    </header>
  );
}
