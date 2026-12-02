import { splitProps, type ComponentProps, type JSX } from "solid-js";
import type { VariantProps } from "class-variance-authority";
import { AlertDialog as KobalteAlertDialog } from "@kobalte/core/alert-dialog";
import { useDialogContext } from "@kobalte/core/dialog";
import { cn } from "../../lib/cn";
import { buttonVariants } from "./button";

/**
 * Alert Dialog Stele UI — диалог, который прерывает пользователя и требует
 * решения: он не закрывается кликом мимо, а роль `alertdialog` заставляет
 * скринридер прочитать его немедленно.
 *
 * Поведение и вид наследуются от `dialog`; отличается только реакция на
 * внешние события — подложка не закрывает окно, выход есть лишь через
 * `AlertDialogAction` / `AlertDialogCancel` или `Escape`.
 *
 * @example
 * ```tsx
 * <AlertDialog>
 *   <AlertDialogTrigger>Удалить</AlertDialogTrigger>
 *   <AlertDialogContent>
 *     <AlertDialogHeader>
 *       <AlertDialogTitle>Удалить файл?</AlertDialogTitle>
 *       <AlertDialogDescription>Файл исчезнет безвозвратно.</AlertDialogDescription>
 *     </AlertDialogHeader>
 *     <AlertDialogFooter>
 *       <AlertDialogCancel>Отмена</AlertDialogCancel>
 *       <AlertDialogAction variant="destructive">Удалить</AlertDialogAction>
 *     </AlertDialogFooter>
 *   </AlertDialogContent>
 * </AlertDialog>
 * ```
 */

/** Корень предупреждающего диалога: те же пропсы, что у `Dialog`. */
export const AlertDialog = KobalteAlertDialog;
export type AlertDialogProps = ComponentProps<typeof AlertDialog>;

/** Портал в `document.body`. */
export const AlertDialogPortal = KobalteAlertDialog.Portal;

/** Затемнение под диалогом. */
export function AlertDialogOverlay(props: ComponentProps<typeof KobalteAlertDialog.Overlay>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteAlertDialog.Overlay
      data-slot="alert-dialog-overlay"
      class={cn(
        "fixed inset-0 z-(--z-overlay) bg-overlay transition-opacity duration-base starting:opacity-0",
        local.class,
      )}
      {...rest}
    />
  );
}

export type AlertDialogContentProps = ComponentProps<typeof KobalteAlertDialog.Content> & {
  /** Размер панели: стандартный (`sm:max-w-lg`) или компактный (`sm:max-w-sm`). */
  size?: "default" | "sm";
};

/** Содержимое вместе с порталом и подложкой. Клик мимо окно не закрывает. */
export function AlertDialogContent(props: AlertDialogContentProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "children",
    "size",
    "onInteractOutside",
    "onPointerDownOutside",
  ]);
  const context = useDialogContext();

  return (
    <KobalteAlertDialog.Portal>
      <AlertDialogOverlay />
      <KobalteAlertDialog.Content
        data-slot="alert-dialog-content"
        data-size={local.size ?? "default"}
        aria-modal={context.modal() ? "true" : undefined}
        // Внешние события Kobalte превращает в закрытие; для alert-диалога это
        // запрещено, поэтому гасим их всегда — обработчик пользователя при этом
        // всё равно вызывается.
        onPointerDownOutside={(event) => {
          local.onPointerDownOutside?.(event);
          event.preventDefault();
        }}
        onInteractOutside={(event) => {
          local.onInteractOutside?.(event);
          event.preventDefault();
        }}
        class={cn(
          "fixed left-1/2 top-1/2 z-(--z-overlay) grid w-full -translate-x-1/2 -translate-y-1/2 gap-4",
          // Поля по 16px на узком экране — панель не липнет к краям.
          "max-w-[calc(100%-2rem)]",
          local.size === "sm" ? "sm:max-w-sm" : "sm:max-w-lg",
          "rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-overlay",
          "transition-opacity duration-base starting:opacity-0",
          local.class,
        )}
        {...rest}
      >
        {local.children}
      </KobalteAlertDialog.Content>
    </KobalteAlertDialog.Portal>
  );
}

export type AlertDialogTriggerProps = ComponentProps<typeof KobalteAlertDialog.Trigger> &
  VariantProps<typeof buttonVariants> & { class?: string };

/** Кнопка, открывающая предупреждающий диалог. */
export function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);

  return (
    <KobalteAlertDialog.Trigger
      data-slot="alert-dialog-trigger"
      class={cn(
        buttonVariants({ variant: local.variant ?? "outline", size: local.size ?? "md" }),
        "data-[expanded]:bg-accent data-[expanded]:text-accent-foreground",
        local.class,
      )}
      {...rest}
    />
  );
}

type AlertDialogButtonProps = Omit<ComponentProps<"button">, "onClick"> &
  VariantProps<typeof buttonVariants> & {
    class?: string;
    /** Вызывается перед закрытием. */
    onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>;
  };

/** Общая кнопка выбора: закрывает диалог и отдаёт событие наружу. */
function AlertDialogChoice(
  props: AlertDialogButtonProps & { slot: string; defaultVariant: "outline" | "primary" },
) {
  const [local, rest] = splitProps(props, [
    "class",
    "variant",
    "size",
    "onClick",
    "slot",
    "defaultVariant",
  ]);
  const context = useDialogContext();

  return (
    <button
      data-slot={local.slot}
      type="button"
      onClick={(event) => {
        local.onClick?.(event);
        context.close();
      }}
      class={cn(
        buttonVariants({ variant: local.variant ?? local.defaultVariant, size: local.size ?? "md" }),
        local.class,
      )}
      {...rest}
    />
  );
}

export type AlertDialogActionProps = AlertDialogButtonProps;

/**
 * Подтверждающее действие. Закрывает диалог; опасные действия помечайте
 * `variant="destructive"`.
 */
export function AlertDialogAction(props: AlertDialogActionProps) {
  return <AlertDialogChoice slot="alert-dialog-action" defaultVariant="primary" {...props} />;
}

export type AlertDialogCancelProps = AlertDialogButtonProps;

/** Отказ от действия: закрывает диалог, ничего не меняя. */
export function AlertDialogCancel(props: AlertDialogCancelProps) {
  return <AlertDialogChoice slot="alert-dialog-cancel" defaultVariant="outline" {...props} />;
}

export type AlertDialogCloseProps = AlertDialogButtonProps;

/** Нейтральное закрытие — для случаев, когда своих кнопок в подвале нет. */
export function AlertDialogClose(props: AlertDialogCloseProps) {
  return <AlertDialogChoice slot="alert-dialog-close" defaultVariant="outline" {...props} />;
}

/** Шапка: заголовок и описание. */
export function AlertDialogHeader(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div data-slot="alert-dialog-header" class={cn("flex flex-col gap-1.5", local.class)} {...rest} />
  );
}

/** Подвал: выбор действия. Без него alert-диалог теряет смысл. */
export function AlertDialogFooter(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="alert-dialog-footer"
      class={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", local.class)}
      {...rest}
    />
  );
}

/**
 * Медальон под иконку или иллюстрацию — ставят над заголовком, когда у диалога
 * есть зрительный якорь: удаление, предупреждение, отзыв доступа.
 *
 * Пропорции эталона сохранены (у shadcn 64px и иконка 32px), но приведены к
 * нашей шкале: 40px и декоративная иконка 20px. Иконку помечайте
 * `aria-hidden="true"` — смысл несёт текст диалога, а не картинка.
 */
export function AlertDialogMedia(props: ComponentProps<"div">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="alert-dialog-media"
      class={cn(
        "mb-1 inline-flex size-10 items-center justify-center rounded-md bg-muted text-muted-foreground",
        "[&_svg:not([class*='size-'])]:size-5",
        local.class,
      )}
      {...rest}
    />
  );
}

/** Заголовок: доступное имя диалога. */
export function AlertDialogTitle(props: ComponentProps<typeof KobalteAlertDialog.Title>) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteAlertDialog.Title
      data-slot="alert-dialog-title"
      class={cn("text-sm font-bold tracking-[0.02em] text-popover-foreground", local.class)}
      {...rest}
    />
  );
}

/** Описание: что именно случится после подтверждения. */
export function AlertDialogDescription(
  props: ComponentProps<typeof KobalteAlertDialog.Description>,
) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <KobalteAlertDialog.Description
      data-slot="alert-dialog-description"
      class={cn("text-sm text-muted-foreground", local.class)}
      {...rest}
    />
  );
}
