import { Show, createSignal, splitProps, type ComponentProps, type JSX } from "solid-js";
import { X } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Тёмная плашка-объявление: единственный элемент кита, который красится
 * не в ступень серого фона, а в `banner`. Так он отделяется от контента и
 * читается как «служебная полоса», а не как часть страницы.
 */
export const bannerVariants = cva(
  [
    "relative flex w-full items-center gap-3",
    "bg-banner px-4 py-2.5 text-sm text-banner-foreground",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "",
        /** Держится у верха окна при прокрутке. Слой — из шкалы theme.css. */
        sticky: "sticky top-0 z-(--z-header)",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type BannerProps = ComponentProps<"aside"> &
  VariantProps<typeof bannerVariants> & {
    class?: string;
    /** Доступное имя области. По умолчанию — «Анонс». */
    label?: string;
    /** Иконка слева. */
    icon?: JSX.Element;
    /** Действие справа: ссылка или кнопка. */
    action?: JSX.Element;
    /** Показывать кнопку закрытия. */
    dismissible?: boolean;
    /** Вызывается после закрытия — например, чтобы запомнить выбор пользователя. */
    onDismiss?: () => void;
  };

/**
 * Плашка-объявление: анонс релиза, статус сервиса, место под рекламу.
 *
 * Содержимое передаётся слотами `BannerTitle` / `BannerDescription`, поэтому
 * разметка остаётся текстовой и доступной, а не скриншотом баннера.
 *
 * @example
 * ```tsx
 * <Banner
 *   label="Рекламное место"
 *   icon={<Megaphone />}
 *   action={<Button size="sm" variant="secondary">Подробнее</Button>}
 *   onDismiss={() => localStorage.setItem("banner", "hidden")}
 * >
 *   <BannerTitle>Здесь может быть ваша реклама</BannerTitle>
 *   <BannerDescription>Формат 970 × 90, без отслеживания.</BannerDescription>
 * </Banner>
 * ```
 */
export function Banner(props: BannerProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "variant",
    "label",
    "icon",
    "action",
    "dismissible",
    "onDismiss",
    "children",
  ]);

  const [visible, setVisible] = createSignal(true);

  const dismiss = () => {
    setVisible(false);
    local.onDismiss?.();
  };

  return (
    <Show when={visible()}>
      <aside
        data-slot="banner"
        data-variant={local.variant ?? "default"}
        role="complementary"
        aria-label={local.label ?? "Анонс"}
        class={cn(bannerVariants({ variant: local.variant }), local.class)}
        {...rest}
      >
        <Show when={local.icon}>
          <span data-slot="banner-icon" aria-hidden="true" class="shrink-0 [&_svg]:size-4">
            {local.icon}
          </span>
        </Show>

        <div data-slot="banner-content" class="min-w-0 flex-1">
          {local.children}
        </div>

        <Show when={local.action}>
          <div data-slot="banner-action" class="shrink-0">
            {local.action}
          </div>
        </Show>

        <Show when={local.dismissible ?? true}>
          <button
            type="button"
            data-slot="banner-close"
            aria-label="Закрыть объявление"
            onClick={dismiss}
            class={cn(
              "inline-flex size-control-sm shrink-0 items-center justify-center rounded-xs",
              "border border-transparent text-banner-foreground opacity-70",
              "transition-opacity duration-fast ease-out",
              "hover:opacity-100 active:opacity-100",
              // Кольцо фокуса из базового слоя — тёмное и на тёмной плашке не видно,
              // поэтому здесь перекрашивается только его цвет: толщину и стиль
              // по-прежнему задаёт базовый слой.
              "focus-visible:outline-banner-foreground",
              "[&_svg]:size-4",
            )}
          >
            <X aria-hidden="true" />
          </button>
        </Show>
      </aside>
    </Show>
  );
}

/** Заголовок объявления — одна жирная строка. */
export function BannerTitle(props: ComponentProps<"p">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <p data-slot="banner-title" class={cn("text-sm font-bold tracking-[0.02em]", local.class)} {...rest} />
  );
}

/** Пояснение под заголовком: приглушено прозрачностью, а не другим цветом. */
export function BannerDescription(props: ComponentProps<"p">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <p data-slot="banner-description" class={cn("mt-0.5 text-sm opacity-80", local.class)} {...rest} />
  );
}
