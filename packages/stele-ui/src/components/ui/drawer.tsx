import { splitProps, type ComponentProps, type JSX } from "solid-js";
import type { VariantProps } from "class-variance-authority";
// Corvu отдаёт ящик только экспортом по умолчанию — именованного `Drawer` в пакете нет.
import CorvuDrawer from "@corvu/drawer";
import { cn } from "../../lib/cn";
import { buttonVariants } from "./button";

/**
 * BottomSheetDialog Stele UI — нижняя панель на `@corvu/drawer`: её можно тянуть мышью и
 * пальцем, она сопротивляется («резинка») и закрывается свайпом вниз. На
 * широком экране выглядит как модалка снизу: та же подложка, тень
 * `shadow-overlay` и hairline-граница, что у диалога.
 *
 * Corvu управляет сдвигом при перетаскивании и закрытии. Стартовый CSS-сдвиг
 * скрывает панель до её первого измерения. При `prefers-reduced-motion`
 * тема убирает пространственные переходы.
 *
 * @example
 * ```tsx
 * <Drawer>
 *   <DrawerTrigger>Корзина</DrawerTrigger>
 *   <DrawerContent>
 *     <DrawerHeader>
 *       <DrawerTitle>Корзина</DrawerTitle>
 *     </DrawerHeader>
 *   </DrawerContent>
 * </Drawer>
 * ```
 */

/** Корень ящика: `open`, `initialOpen`, `onOpenChange`, `snapPoints`, `side`. */
export const Drawer = CorvuDrawer;
export type DrawerProps = ComponentProps<typeof Drawer>;

/** Портал в `document.body`. */
export const DrawerPortal = CorvuDrawer.Portal;

export type DrawerTriggerProps = ComponentProps<typeof CorvuDrawer.Trigger> &
  VariantProps<typeof buttonVariants> & { class?: string };

/** Кнопка, открывающая ящик. */
export function DrawerTrigger(props: DrawerTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);

  return (
    <CorvuDrawer.Trigger
      data-slot="drawer-trigger"
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        "data-[open]:bg-accent data-[open]:text-accent-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Затемнение под ящиком. */
export function DrawerOverlay(props: ComponentProps<typeof CorvuDrawer.Overlay>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <CorvuDrawer.Overlay
      data-slot="drawer-overlay"
      class={cn(
        "fixed inset-0 z-(--z-overlay) bg-overlay transition-opacity duration-slow ease-out starting:opacity-0",
        // Corvu оставляет диалог открытым до завершения сдвига панели.
        // Подложка должна начать исчезать одновременно с ней.
        "data-[closing]:opacity-0 data-[closed]:opacity-0",
        local.class,
      )}
      {...rest}
    />
  );
}

export type DrawerContentProps = ComponentProps<typeof CorvuDrawer.Content>;

/** Содержимое ящика вместе с порталом, подложкой и «ручкой». */
export function DrawerContent(props: DrawerContentProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);

  return (
    <CorvuDrawer.Portal>
      <DrawerOverlay />
      <CorvuDrawer.Content
        data-slot="drawer-content"
        class={cn(
          "group/drawer-content fixed z-(--z-overlay) flex flex-col gap-4 border-border bg-popover p-4 text-popover-foreground shadow-overlay outline-none",
          "data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:max-h-[calc(100dvh-3rem)] data-[side=bottom]:rounded-t-lg data-[side=bottom]:border-t",
          "data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:max-h-[calc(100dvh-3rem)] data-[side=top]:rounded-b-lg data-[side=top]:border-b",
          "data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-80 data-[side=left]:max-w-[calc(100vw-3rem)] data-[side=left]:rounded-r-lg data-[side=left]:border-r",
          "data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-80 data-[side=right]:max-w-[calc(100vw-3rem)] data-[side=right]:rounded-l-lg data-[side=right]:border-l",
          // При первом рендере Corvu ещё не знает размер панели и задаёт ей
          // нулевой transform. Отдельный translate предотвращает этот скачок.
          "data-[side=bottom]:starting:translate-y-full data-[side=top]:starting:-translate-y-full",
          "data-[side=right]:starting:translate-x-full data-[side=left]:starting:-translate-x-full",
          "transition-transform duration-slow ease-out",
          // Corvu доигрывает закрытие по `transitionend` и без него оставляет
          // панель смонтированной. При `prefers-reduced-motion` тема гасит
          // transform в переходах, поэтому уход подстраховываем прозрачностью:
          // тема оставляет её в списке переходов, событие доходит, ящик
          // размонтируется вместе с подложкой. При обычном движении правило
          // выключено (`motion-reduce:`), и панель уезжает сдвигом, как раньше.
          "data-[closing]:motion-reduce:opacity-0",
          local.class,
        )}
        {...rest}
      >
        <DrawerHandle />
        {local.children}
      </CorvuDrawer.Content>
    </CorvuDrawer.Portal>
  );
}

/**
 * «Ручка» перетаскивания. Визуальная подсказка, а не элемент управления:
 * тянуть можно за любое место панели, поэтому от скринридера её прячем.
 */
export function DrawerHandle(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="drawer-handle"
      aria-hidden="true"
      class={cn(
        "mx-auto mt-3 h-1 w-10 shrink-0 rounded-xs bg-border group-data-[side=left]/drawer-content:hidden group-data-[side=right]/drawer-content:hidden",
        local.class,
      )}
      {...rest}
    />
  );
}

export type DrawerCloseProps = Omit<ComponentProps<"button">, "onClick"> &
  VariantProps<typeof buttonVariants> & {
    class?: string;
    /** Вызывается перед закрытием. */
    onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
  };

/**
 * Кнопка, закрывающая ящик.
 *
 * Своя кнопка вместо `Drawer.Close`: Corvu подставляет `aria-label="close"`,
 * из-за чего текстовое «Закрыть» озвучивалось бы по-английски.
 */
export function DrawerClose(props: DrawerCloseProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size", "aria-label", "onClick"]);
  const context = CorvuDrawer.useDialogContext();

  return (
    <button
      data-slot="drawer-close"
      type="button"
      aria-label={local["aria-label"] ?? (props.children === undefined ? "Закрыть" : undefined)}
      onClick={(event) => {
        local.onClick?.(event);
        context.setOpen(false);
      }}
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        local.class,
      )}
      {...rest}
    />
  );
}

/** Шапка ящика. */
export function DrawerHeader(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div data-slot="drawer-header" class={cn("flex flex-col gap-1.5 text-left", local.class)} {...rest} />
  );
}

/** Подвал ящика: действия прижаты к нижнему краю. */
export function DrawerFooter(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="drawer-footer"
      class={cn("mt-auto flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", local.class)}
      {...rest}
    />
  );
}

/** Заголовок ящика: доступное имя панели. */
export function DrawerTitle(props: ComponentProps<typeof CorvuDrawer.Label>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <CorvuDrawer.Label
      data-slot="drawer-title"
      class={cn("text-sm font-bold tracking-[0.02em] text-popover-foreground", local.class)}
      {...rest}
    />
  );
}

/** Описание ящика. */
export function DrawerDescription(props: ComponentProps<typeof CorvuDrawer.Description>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <CorvuDrawer.Description
      data-slot="drawer-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}

// Существующие импорты и селекторы Drawer продолжают работать через тот же примитив.
export const BottomSheetDialog = Drawer;
export const BottomSheetDialogPortal = DrawerPortal;
export const BottomSheetDialogTrigger = DrawerTrigger;
export const BottomSheetDialogOverlay = DrawerOverlay;
export const BottomSheetDialogContent = DrawerContent;
export const BottomSheetDialogHandle = DrawerHandle;
export const BottomSheetDialogClose = DrawerClose;
export const BottomSheetDialogHeader = DrawerHeader;
export const BottomSheetDialogFooter = DrawerFooter;
export const BottomSheetDialogTitle = DrawerTitle;
export const BottomSheetDialogDescription = DrawerDescription;

export type BottomSheetDialogProps = DrawerProps;
export type BottomSheetDialogTriggerProps = DrawerTriggerProps;
export type BottomSheetDialogContentProps = DrawerContentProps;
export type BottomSheetDialogCloseProps = DrawerCloseProps;
