import { Show, splitProps, type JSX } from "solid-js";
import { Toast as KobalteToast, toaster, type ToastRegionOptions } from "@kobalte/core/toast";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export type ToastVariant = "default" | "success" | "warning" | "destructive";

/**
 * Внешний вид уведомления. Это всплывающий слой, поэтому здесь — единственное
 * место кита, где уместна тень.
 *
 * Колонка иконки сжимается в ноль, если иконки нет: уведомление без иконки
 * не должно получать пустой отступ слева.
 */
export const toastVariants = cva(
  [
    "pointer-events-auto grid w-full grid-cols-[0px_1fr_auto] items-start gap-y-0.5",
    "rounded-md border border-border bg-popover p-3 text-sm text-popover-foreground shadow-popover",
    // Появление и уход: уведомление выезжает снизу и гаснет. Свойство
    // перечислено явно — `transition-all` в ките запрещён, а анимируются
    // здесь ровно прозрачность и сдвиг.
    "transition-[opacity,transform] duration-base ease-out",
    "starting:translate-y-1 starting:opacity-0",
    "data-[closed]:translate-y-1 data-[closed]:opacity-0",
    "has-[>[data-slot=toast-icon]]:grid-cols-[1rem_1fr_auto]",
    "has-[>[data-slot=toast-icon]]:gap-x-3",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "[--toast-accent:var(--muted-foreground)]",
        success: "[--toast-accent:var(--success)]",
        warning: "[--toast-accent:var(--warning)]",
        destructive: "[--toast-accent:var(--danger)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

/** Иконка на вариант: смысл несёт не только цвет плашки. */
const VARIANT_ICONS: Record<ToastVariant, () => JSX.Element> = {
  default: () => <Info />,
  success: () => <CircleCheck />,
  warning: () => <TriangleAlert />,
  destructive: () => <CircleAlert />,
};

export type ToastOptions = {
  /** Заголовок. По нему уведомление узнают и скринридер, и глаз. */
  title?: JSX.Element;
  /** Пояснение под заголовком. */
  description?: JSX.Element;
  variant?: ToastVariant;
  /** Сколько миллисекунд уведомление живёт. */
  duration?: number;
  /** Не скрывать по таймеру — только кнопкой или Escape. */
  persistent?: boolean;
  /**
   * Срочность для скринридера: `high` — перебить (по умолчанию),
   * `low` — дождаться паузы. Фоновые задачи стоит показывать как `low`.
   */
  priority?: "high" | "low";
  /** Своя иконка. `null` — без иконки, смысл остаётся в тексте. */
  icon?: JSX.Element | null;
};

type ToastCardProps = ToastOptions & { toastId: number };

/** Содержимое одного уведомления: иконка, заголовок, описание, закрытие. */
function ToastCard(props: ToastCardProps) {
  const [local] = splitProps(props, [
    "toastId",
    "title",
    "description",
    "variant",
    "duration",
    "persistent",
    "priority",
    "icon",
  ]);

  const variant = () => local.variant ?? "default";
  const icon = () => (local.icon === undefined ? VARIANT_ICONS[variant()]() : local.icon);

  return (
    <KobalteToast
      toastId={local.toastId}
      duration={local.duration}
      persistent={local.persistent}
      priority={local.priority}
      data-slot="toast"
      data-variant={variant()}
      class={toastVariants({ variant: local.variant })}
    >
      <Show when={icon()}>
        <span
          data-slot="toast-icon"
          aria-hidden="true"
          class="col-start-1 row-start-1 mt-0.5 text-(--toast-accent) [&_svg]:size-4 [&_svg]:shrink-0"
        >
          {icon()}
        </span>
      </Show>

      <Show when={local.title}>
        <KobalteToast.Title
          data-slot="toast-title"
          class="col-start-2 row-start-1 text-sm font-bold tracking-[0.02em]"
        >
          {local.title}
        </KobalteToast.Title>
      </Show>

      <Show when={local.description}>
        <KobalteToast.Description
          data-slot="toast-description"
          class="col-start-2 row-start-2 text-sm text-muted-foreground"
        >
          {local.description}
        </KobalteToast.Description>
      </Show>

      <KobalteToast.CloseButton
        data-slot="toast-close"
        aria-label="Закрыть уведомление"
        class={cn(
          "col-start-3 row-start-1 ms-2 inline-flex size-control-sm shrink-0 items-center justify-center",
          "rounded-xs border border-transparent text-muted-foreground",
          // Кольцо фокуса наследуется из базового слоя — оно же нужно клавиатуре.
          "transition-colors duration-fast ease-out",
          "hover:bg-tag hover:text-foreground",
          "[&_svg]:size-4",
        )}
      >
        <X aria-hidden="true" />
      </KobalteToast.CloseButton>
    </KobalteToast>
  );
}

export type ToastHelper = {
  /** Показать уведомление. Возвращает id, по которому его можно закрыть. */
  (options: ToastOptions): number;
  /** Закрыть уведомление по id. */
  dismiss: (id: number) => number;
  /** Закрыть все уведомления, включая очередь. */
  clear: () => void;
};

function show(options: ToastOptions): number {
  return toaster.show((props) => <ToastCard toastId={props.toastId} {...options} />);
}

/**
 * Императивный хелпер: `toast({ ... })`. Живёт вне Solid-реактивности,
 * поэтому вызывается из обработчиков событий, а не из тела компонента.
 */
export const toast: ToastHelper = Object.assign(show, {
  dismiss: (id: number) => toaster.dismiss(id),
  clear: () => toaster.clear(),
});

export type ToasterProps = ToastRegionOptions & {
  class?: string;
  id?: string;
  /** Доступное имя области уведомлений. */
  label?: string;
};

/**
 * Область уведомлений: стек снизу справа, максимум три штуки, авто-скрытие
 * с паузой при наведении и фокусе, закрытие по Escape.
 *
 * Рендерится один раз на приложение — рядом с корнем разметки.
 *
 * @example
 * ```tsx
 * <Toaster />
 * <Button onClick={() => toast({ title: "Сохранено", variant: "success" })}>
 *   Сохранить
 * </Button>
 * ```
 */
export function Toaster(props: ToasterProps) {
  const [local, rest] = splitProps(props, ["class", "label"]);

  return (
    <KobalteToast.Region
      data-slot="toaster"
      aria-label={local.label ?? "Уведомления"}
      class={cn(
        // Слой берётся из шкалы theme.css: уведомления обязаны перекрывать модалки.
        "fixed right-4 bottom-4 z-(--z-toast) flex w-96 max-w-[calc(100vw-2rem)] flex-col",
        local.class,
      )}
      {...rest}
    >
      <KobalteToast.List data-slot="toaster-list" class="flex flex-col gap-2" />
    </KobalteToast.Region>
  );
}
