import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { buttonVariants } from "./button";
import { mergeDescribedBy, useField } from "./field";

export const inputGroupVariants = cva(
  [
    "flex h-control-md w-full min-w-0 items-center rounded-md border border-input bg-card",
    "font-sans text-sm text-foreground transition-colors duration-base ease-out",
    "hover:border-border-hover",
    // Фокус и ошибка красят общую рамку: кольцо и цвет — на группе, а не на
    // вложенном поле, иначе контрол выглядел бы двумя.
    "has-[input:focus-visible]:border-ring",
    "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
    // Ошибка приходит и с самой группы (`invalid`), и от вложенного контрола.
    "data-[invalid]:border-destructive",
    "has-[[aria-invalid=true]]:border-destructive",
    "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-control-sm",
        md: "h-control-md",
        lg: "h-control-lg",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type InputGroupProps = Omit<ComponentProps<"div">, "id"> &
  VariantProps<typeof inputGroupVariants> & {
    id?: string;
    invalid?: boolean;
    class?: string;
  };

/**
 * Поле с аддонами: иконка, единица измерения или кнопка в общей рамке.
 *
 * Рамка здесь одна — на группе. Вложенный `Input` свою границу отдаёт
 * (`border-0 bg-transparent`), а фокус и ошибка подсвечивают общую рамку через
 * `has-[…]`: так аддон и поле выглядят одним контролом, а не двумя.
 */
export function InputGroup(props: InputGroupProps) {
  const field = useField();
  const [local, rest] = splitProps(props, [
    "class",
    "size",
    "id",
    "invalid",
    "aria-invalid",
    "aria-describedby",
  ]);

  return (
    <div
      data-slot="input-group"
      role="group"
      data-invalid={local.invalid ?? field?.invalid() ? "" : undefined}
      aria-invalid={local["aria-invalid"] ?? local.invalid ?? field?.invalid() ?? undefined}
      aria-describedby={mergeDescribedBy(local["aria-describedby"], field)}
      class={cn(
        inputGroupVariants({ size: local.size }),
        // Контрол внутри отдаёт рамку, фон и кольцо фокуса группе и занимает
        // всё место между аддонами.
        "[&>[data-slot=input]]:h-full [&>[data-slot=input]]:flex-1",
        "[&>[data-slot=input]]:border-0 [&>[data-slot=input]]:bg-transparent",
        "[&>[data-slot=input]]:focus-visible:border-0 [&>[data-slot=input]]:focus-visible:outline-hidden",
        local.class,
      )}
      {...rest}
    />
  );
}

export type InputGroupAddonProps = ComponentProps<"div"> & {
  align?: "start" | "end";
  /** Hairline между аддоном и полем. */
  divider?: boolean;
  class?: string;
};

/** Аддон слева или справа: иконка, текст, кнопка. */
export function InputGroupAddon(props: InputGroupAddonProps) {
  const [local, rest] = splitProps(props, ["class", "align", "divider"]);
  const isEnd = () => local.align === "end";

  return (
    <div
      data-slot="input-group-addon"
      data-align={local.align ?? "start"}
      class={cn(
        // `self-stretch` растягивает аддон на высоту группы: без него
        // разделитель (`divider`) рисовался бы короткой чёрточкой по центру.
        "flex shrink-0 items-center gap-2 self-stretch px-3 text-muted-foreground",
        "[&_svg:not([class*='size-'])]:size-4",
        isEnd() ? "order-last" : "order-first",
        local.divider && (isEnd() ? "border-l border-border" : "border-r border-border"),
        local.class,
      )}
      {...rest}
    />
  );
}

/** Текстовая подпись аддона: «₽», «кг», «https://». */
export function InputGroupText(props: ComponentProps<"span">) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <span
      data-slot="input-group-text"
      class={cn("font-mono text-sm text-muted-foreground select-none", local.class)}
      {...rest}
    />
  );
}

export type InputGroupButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { class?: string };

/**
 * Кнопка внутри группы. По умолчанию — призрачная и маленькая: рамку рисует
 * группа, вторая граница внутри контрола выглядела бы как разрыв.
 */
export function InputGroupButton(props: InputGroupButtonProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size", "type"]);

  return (
    <button
      data-slot="input-group-button"
      type={local.type ?? "button"}
      class={cn(
        buttonVariants({ variant: local.variant ?? "ghost", size: local.size ?? "sm" }),
        "shrink-0",
        local.class,
      )}
      {...rest}
    />
  );
}
