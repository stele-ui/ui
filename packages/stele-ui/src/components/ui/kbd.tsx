import { splitProps, type ComponentProps } from "solid-js";
import { cn } from "../../lib/cn";

/**
 * Клавиша: JetBrains Mono 14px, hairline-граница, нижняя грань 2px — она и
 * даёт «объём» без тени. Фон — `bg-surface`, как у шапки таблицы.
 */
export function Kbd(props: ComponentProps<"kbd">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <kbd
      data-slot="kbd"
      class={cn(
        "inline-flex min-w-6 items-center justify-center rounded-xs border border-border border-b-2",
        "bg-surface px-1.5 py-0.5 font-mono text-sm leading-normal text-muted-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Группа клавиш одного сочетания: `Ctrl` + `K` с общим ритмом отступов. */
export function KbdGroup(props: ComponentProps<"span">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <span
      data-slot="kbd-group"
      class={cn("inline-flex items-center gap-1", local.class)}
      {...rest}
    />
  );
}
