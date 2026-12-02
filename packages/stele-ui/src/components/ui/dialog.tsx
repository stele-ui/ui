import { Show, splitProps, type ComponentProps, type JSX } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { Dialog as KobalteDialog, useDialogContext } from "@kobalte/core/dialog";
import { X } from "lucide-solid";
import { cn } from "../../lib/cn";
import { buttonVariants } from "./button";

/**
 * Диалог Stele UI — модальное окно на Kobalte Dialog: фокус-трап, скрытие
 * внешнего содержимого от скринридеров, возврат фокуса на триггер, закрытие
 * по Escape и по клику на подложку.
 *
 * Внешний вид: `bg-popover`, hairline-граница, радиус 6px и единственная
 * допустимая для модалок тень `shadow-overlay`. Остальные слои кита тень не
 * используют.
 *
 * @example
 * ```tsx
 * <Dialog>
 *   <DialogTrigger>Удалить</DialogTrigger>
 *   <DialogContent>
 *     <DialogHeader>
 *       <DialogTitle>Удалить файл?</DialogTitle>
 *       <DialogDescription>Действие необратимо.</DialogDescription>
 *     </DialogHeader>
 *     <DialogFooter>
 *       <DialogClose>Отмена</DialogClose>
 *     </DialogFooter>
 *   </DialogContent>
 * </Dialog>
 * ```
 */

/** Корень диалога. `open` / `defaultOpen` / `onOpenChange`, `modal` — из Kobalte. */
export const Dialog = KobalteDialog;
export type DialogProps = ComponentProps<typeof Dialog>;

/** Портал в `document.body`: своего DOM не создаёт, нужен для выхода из stacking context. */
export const DialogPortal = KobalteDialog.Portal;

/** Затемнение под модалкой. Единственный элемент кита с `bg-overlay`. */
export function DialogOverlay(props: ComponentProps<typeof KobalteDialog.Overlay>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDialog.Overlay
      data-slot="dialog-overlay"
      class={cn(
        "fixed inset-0 z-(--z-overlay) bg-overlay",
        // Появление — только прозрачностью: под reduced-motion тема гасит
        // пространственные сдвиги, но смену прозрачности оставляет.
        "transition-opacity duration-base starting:opacity-0",
        local.class,
      )}
      {...rest}
    />
  );
}

const dialogContentVariants = cva(
  "fixed left-1/2 top-1/2 z-(--z-overlay) grid w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4",
  {
    variants: {
      size: {
        default: "max-w-lg",
        medium: "max-w-2xl",
        wide: "max-w-5xl",
      },
    },
    defaultVariants: { size: "default" },
  },
);

export type DialogContentProps = ComponentProps<typeof KobalteDialog.Content> &
  VariantProps<typeof dialogContentVariants> & {
    /** Крестик в правом верхнем углу. По умолчанию есть — у модалки должен быть явный выход. */
    showCloseButton?: boolean;
  };

/**
 * Содержимое диалога вместе с порталом и подложкой: `<DialogPortal>` и
 * `<DialogOverlay>` внутри, поэтому в разметке пользователя они не нужны.
 */
export function DialogContent(props: DialogContentProps) {
  const [local, rest] = splitProps(props, ["class", "children", "size", "showCloseButton"]);
  const context = useDialogContext();
  const size = () => local.size ?? "default";

  return (
    <KobalteDialog.Portal>
      <DialogOverlay />
      <KobalteDialog.Content
        data-slot="dialog-content"
        data-size={size()}
        // Kobalte прячет внешний контент через aria-hidden и aria-modal не ставит —
        // добавляем сами, иначе модальность не объявлена. Проп пользователя важнее.
        aria-modal={context.modal() ? "true" : undefined}
        class={cn(
          dialogContentVariants({ size: size() }),
          "max-h-[calc(100dvh-2rem)] overflow-y-auto",
          "rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-overlay",
          "transition-opacity duration-base starting:opacity-0",
          local.class,
        )}
        {...rest}
      >
        {local.children}
        <Show when={local.showCloseButton ?? true}>
          <DialogClose
            aria-label="Закрыть"
            variant="ghost"
            size="icon-sm"
            class="absolute right-2 top-2"
          >
            <X aria-hidden="true" />
          </DialogClose>
        </Show>
      </KobalteDialog.Content>
    </KobalteDialog.Portal>
  );
}

export type DialogTriggerProps = ComponentProps<typeof KobalteDialog.Trigger> &
  VariantProps<typeof buttonVariants> & { class?: string };

/** Кнопка, открывающая диалог. Стилизуется вариантами `buttonVariants`. */
export function DialogTrigger(props: DialogTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);

  return (
    <KobalteDialog.Trigger
      data-slot="dialog-trigger"
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        "data-[expanded]:bg-accent data-[expanded]:text-accent-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

export type DialogCloseProps = Omit<ComponentProps<"button">, "onClick"> &
  VariantProps<typeof buttonVariants> & {
    class?: string;
    /** Вызывается перед закрытием. */
    onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
  };

/**
 * Кнопка, закрывающая диалог. Возврат фокуса на триггер делает Kobalte.
 *
 * Своя кнопка вместо `Dialog.CloseButton`: примитив всегда проставляет
 * `aria-label`, из-за чего текстовый «Отмена» озвучивался бы как «Dismiss».
 */
export function DialogClose(props: DialogCloseProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size", "aria-label", "onClick"]);
  const context = useDialogContext();

  return (
    <button
      data-slot="dialog-close"
      type="button"
      // Имя нужно только иконке без текста: явный aria-label и текст кнопки приоритетнее.
      aria-label={local["aria-label"] ?? (props.children === undefined ? "Закрыть" : undefined)}
      onClick={(event) => {
        local.onClick?.(event);
        context.close();
      }}
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        local.class,
      )}
      {...rest}
    />
  );
}

/** Шапка: заголовок и описание. */
export function DialogHeader(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="dialog-header"
      class={cn("flex flex-col gap-1.5 pr-8 text-left", local.class)}
      {...rest}
    />
  );
}

export type DialogFooterProps = ComponentProps<"div"> & {
  /** Кнопка закрытия в подвале. По умолчанию отключена. */
  showCloseButton?: boolean;
};

/** Подвал: действия диалога, выровненные вправо. */
export function DialogFooter(props: DialogFooterProps) {
  const [local, rest] = splitProps(props, ["class", "children", "showCloseButton"]);

  return (
    <div
      data-slot="dialog-footer"
      class={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", local.class)}
      {...rest}
    >
      {local.children}
      <Show when={local.showCloseButton ?? false}>
        <DialogClose>Закрыть</DialogClose>
      </Show>
    </div>
  );
}

/** Заголовок диалога. Kobalte связывает его с содержимым через `aria-labelledby`. */
export function DialogTitle(props: ComponentProps<typeof KobalteDialog.Title>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDialog.Title
      data-slot="dialog-title"
      class={cn("text-sm font-bold tracking-[0.02em] text-popover-foreground", local.class)}
      {...rest}
    />
  );
}

/**
 * Описание диалога: связывается через `aria-describedby`. Если описания нет,
 * передайте `aria-describedby={undefined}` в `DialogContent`.
 */
export function DialogDescription(props: ComponentProps<typeof KobalteDialog.Description>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteDialog.Description
      data-slot="dialog-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}
