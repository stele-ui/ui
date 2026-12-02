import { Show, createSignal, splitProps, type ComponentProps, type JSX } from "solid-js";
import { X } from "lucide-solid";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Тёмная плашка-объявление: единственный элемент кита, который красится
 * не в ступень серого фона, а в `banner`. Так он отделяется от контента и
 * читается как «служебная полоса», а не как часть страницы.
 *
 * Раскладка — переносящийся флекс, а не жёсткая сетка: в узком контейнере
 * (мобильная колонка, сайдбар) действие уходит на вторую строку, а не
 * выдавливает текст в столбик по одному слову. Поэтому у содержимого задан
 * `min-w-[12rem]` — это и есть порог переноса.
 */
export const bannerVariants = cva(
  [
    "relative flex w-full flex-wrap items-center gap-x-3 gap-y-2",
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
    /** Доступная подпись кнопки закрытия. По умолчанию — «Закрыть объявление». */
    closeLabel?: string;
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
    "closeLabel",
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
          {/* Иконка держится первой строки заголовка: по центру двухстрочной
              плашки она оказывалась рядом с пояснением, а не с заголовком. */}
          <span data-slot="banner-icon" aria-hidden="true" class="mt-0.5 shrink-0 self-start [&_svg]:size-4">
            {local.icon}
          </span>
        </Show>

        <div data-slot="banner-content" class="min-w-[12rem] flex-1">
          {local.children}
        </div>

        <Show when={local.action}>
          <div data-slot="banner-action" class="ms-auto shrink-0">
            {local.action}
          </div>
        </Show>

        <Show when={local.dismissible ?? true}>
          <button
            type="button"
            data-slot="banner-close"
            aria-label={local.closeLabel ?? "Закрыть объявление"}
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

export type BannerTitleProps = ComponentProps<"p">;

/** Заголовок объявления — одна жирная строка. `m-0`: часть — это `<p>`, и без сброса её сдвигает типографика страницы-хозяина. */
export function BannerTitle(props: BannerTitleProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <p
      data-slot="banner-title"
      class={cn("m-0 text-sm font-bold tracking-[0.02em]", local.class)}
      {...rest}
    />
  );
}

export type BannerDescriptionProps = ComponentProps<"p">;

/** Пояснение под заголовком: приглушено токеном `banner-muted`, а не прозрачностью. */
export function BannerDescription(props: BannerDescriptionProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <p
      data-slot="banner-description"
      class={cn("m-0 mt-0.5 text-sm text-banner-muted", local.class)}
      {...rest}
    />
  );
}
