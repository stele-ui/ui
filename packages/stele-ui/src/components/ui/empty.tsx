import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Пустое состояние — это не «дырка» в интерфейсе, а объяснение: что здесь
 * появится и что для этого сделать. Поэтому фон `surface`, пунктирная
 * hairline-рамка и мягкая подача вместо крика.
 */
export const emptyVariants = cva(
  [
    "flex w-full flex-col items-center justify-center gap-3 text-center",
    "rounded-md border border-dashed border-border bg-surface",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "px-4 py-8",
        md: "px-6 py-12",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

/** Текст по умолчанию: осмысленный, а не «No data» — иначе пустое состояние бесполезно. */
const DEFAULT_TITLE = "Пока ничего нет";
const DEFAULT_DESCRIPTION = "Как только появятся данные, они отобразятся здесь.";

export type EmptyProps = Omit<ComponentProps<"div">, "children" | "title"> &
  VariantProps<typeof emptyVariants> & {
    class?: string;
    /** Иконка или иллюстрация над заголовком. */
    icon?: JSX.Element;
    /** Заголовок. По умолчанию — осмысленная фраза, а не заглушка. */
    title?: JSX.Element;
    /** Пояснение: что произойдёт дальше. */
    description?: JSX.Element;
    /** Действие: кнопка или ссылка, которая выводит из пустоты. */
    action?: JSX.Element;
    /**
     * Объявить состояние скринридеру (`role="status"`). Включайте только для
     * пустоты, которая появилась асинхронно после загрузки: у статичного блока
     * live-region превращается в шум — на странице с четырьмя пустыми
     * состояниями скринридер прочитает все четыре.
     */
    announce?: boolean;
  };

/**
 * Пустое состояние со слотами «иконка → заголовок → описание → действие».
 *
 * По умолчанию блок молчит для скринридера: статичная пустота — часть
 * разметки, а не событие. Если состояние приехало запросом уже после
 * отрисовки, включите `announce` — тогда блок получит `role="status"`.
 *
 * @example
 * ```tsx
 * <Empty
 *   icon={<Inbox />}
 *   title="Заявок пока нет"
 *   description="Отправьте первую заявку — она появится здесь."
 *   action={<Button variant="primary">Создать заявку</Button>}
 * />
 * ```
 */
export function Empty(props: EmptyProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "size",
    "icon",
    "title",
    "description",
    "action",
    "role",
    "announce",
  ]);

  return (
    <div
      data-slot="empty"
      // Явная роль сильнее пропа: `role="note"` остаётся возможным и с `announce`.
      role={local.role ?? (local.announce ? "status" : undefined)}
      class={cn(emptyVariants({ size: local.size }), local.class)}
      {...rest}
    >
      <Show when={local.icon}>
        <span
          data-slot="empty-icon"
          aria-hidden="true"
          class={cn(
            "flex items-center justify-center rounded-full border border-border bg-card p-2 text-muted-foreground",
            "[&_svg]:size-5 [&_svg]:shrink-0",
          )}
        >
          {local.icon}
        </span>
      </Show>

      <div data-slot="empty-text" class="flex flex-col gap-1">
        <div
          data-slot="empty-title"
          class="text-sm font-bold tracking-[0.02em] text-card-foreground"
        >
          {local.title ?? DEFAULT_TITLE}
        </div>
        {/* `m-0`: пояснение — это `<p>`, и без сброса оно подхватывает отступы
            абзаца из типографики страницы-хозяина, разъезжаясь с заголовком. */}
        <p data-slot="empty-description" class="m-0 max-w-md text-balance text-sm text-muted-foreground">
          {local.description ?? DEFAULT_DESCRIPTION}
        </p>
      </div>

      <Show when={local.action}>
        <div data-slot="empty-action" class="mt-1 flex flex-wrap items-center justify-center gap-2">
          {local.action}
        </div>
      </Show>
    </div>
  );
}
