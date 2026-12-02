import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/** Точка события. Тон — только акцент на характере записи, смысл несёт текст. */
export const timelineMarkerVariants = cva(
  "relative z-10 mt-1.5 size-2.5 shrink-0 rounded-full border-2 border-card",
  {
    variants: {
      tone: {
        default: "bg-foreground",
        success: "bg-success",
        warning: "bg-warning",
        danger: "bg-danger",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  },
);

export type TimelineProps = ComponentProps<"ol"> & { class?: string };

/** Лента событий: вертикальный список `<ol>` — порядок здесь значим. */
export function Timeline(props: TimelineProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return <ol data-slot="timeline" class={cn("flex flex-col", local.class)} {...rest} />;
}

export type TimelineItemProps = ComponentProps<"li"> &
  VariantProps<typeof timelineMarkerVariants> & {
    /** Дата или время события. */
    date: string;
    /** Машинночитаемая дата для `<time datetime>`. */
    datetime?: string;
    /** Заголовок события. */
    title: JSX.Element;
    /** Описание: подробности, автор, ссылка. */
    children?: JSX.Element;
    class?: string;
  };

/**
 * Событие ленты: точка на общей линии, дата, заголовок и описание.
 *
 * Линия — это `border-l` нулевой ширины: hairline ровно 1px, без «полутонов»
 * на ретине. `group-first`/`group-last` подрезают её у крайних событий, чтобы
 * лента не начиналась и не обрывалась в пустоту.
 */
export function TimelineItem(props: TimelineItemProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "date",
    "datetime",
    "title",
    "children",
    "tone",
  ]);

  return (
    <li
      data-slot="timeline-item"
      class={cn("group relative grid grid-cols-[auto_1fr] gap-x-3 pb-6 last:pb-0", local.class)}
      {...rest}
    >
      <span class="relative flex justify-center">
        <span
          aria-hidden="true"
          data-slot="timeline-rail"
          class="absolute inset-y-0 left-1/2 w-0 -translate-x-1/2 border-l border-border group-first:top-3 group-last:hidden"
        />
        <span
          aria-hidden="true"
          data-slot="timeline-marker"
          class={timelineMarkerVariants({ tone: local.tone })}
        />
      </span>

      <div class="min-w-0">
        <time data-slot="timeline-date" datetime={local.datetime} class="label-mono block">
          {local.date}
        </time>
        <p
          data-slot="timeline-title"
          class="mt-1 text-sm font-bold tracking-[0.02em] text-foreground"
        >
          {local.title}
        </p>
        <Show when={local.children}>
          <div data-slot="timeline-description" class="mt-1 text-sm text-muted-foreground">
            {local.children}
          </div>
        </Show>
      </div>
    </li>
  );
}
