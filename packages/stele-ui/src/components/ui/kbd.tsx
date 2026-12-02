import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";

export type KbdProps = ComponentProps<"kbd"> & { class?: string };
export type KbdGroupProps = ComponentProps<"span"> & { class?: string };

/**
 * Клавиша: JetBrains Mono 14px, hairline-граница, нижняя грань 2px — она и
 * даёт «объём» без тени. Фон — `bg-surface`, как у шапки таблицы.
 */
export function Kbd(props: KbdProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <kbd
      data-slot="kbd"
      class={cn(
        "inline-flex min-w-6 items-center justify-center rounded-xs border border-border border-b-2",
        "bg-surface px-1.5 py-0.5 font-mono text-sm leading-normal text-muted-foreground",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Группа клавиш одного сочетания: `Ctrl` + `K` с общим ритмом отступов. */
export function KbdGroup(props: KbdGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <span
      data-slot="kbd-group"
      class={cn("inline-flex items-center gap-1", local.class)}
      {...rest}
    />
  );
}
