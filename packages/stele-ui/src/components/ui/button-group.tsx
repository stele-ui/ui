import { createContext, splitProps, useContext, type Accessor, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

type Orientation = "horizontal" | "vertical";

type ButtonGroupContextValue = { orientation: Accessor<Orientation> };

const ButtonGroupContext = createContext<ButtonGroupContextValue>();

export const buttonGroupVariants = cva(
  "inline-flex w-fit items-stretch [&>*:hover]:z-10 [&>*]:focus-visible:z-10",
  {
    variants: {
      orientation: {
        horizontal:
          "flex-row [&>*:not(:first-child)]:-ml-px [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none",
        vertical:
          "flex-col [&>*:not(:first-child)]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  },
);

export type ButtonGroupProps = Omit<ComponentProps<"div">, "role"> &
  VariantProps<typeof buttonGroupVariants> & {
    class?: string;
  };

/**
 * Склейка кнопок в один контрол: общая рамка без удвоения и скругления только
 * по краям.
 *
 * Внутри — обычные `Button`: группа не навязывает им варианты, а лишь снимает
 * лишние границы. Склейка идёт отрицательным отступом (`-ml-px` / `-mt-px`) у
 * всех детей, кроме первого, — тогда соседние рамки ложатся одна на другую и
 * шов остаётся ровно 1px. Скругления снимаются не у «средних», а у краёв
 * (`not(:first-child)` / `not(:last-child)`): так правило не спорит с радиусом
 * самой кнопки и не зависит от порядка классов в собранном CSS.
 *
 * Наведение и фокус поднимают кнопку по `z-index`, иначе соседняя рамка
 * перекрывает подсветку.
 */
export function ButtonGroup(props: ButtonGroupProps) {
  const [local, rest] = splitProps(props, ["class", "orientation"]);

  const orientation = () => local.orientation ?? "horizontal";

  return (
    <ButtonGroupContext.Provider value={{ orientation }}>
      <div
        data-slot="button-group"
        data-orientation={orientation()}
        role="group"
        class={cn(buttonGroupVariants({ orientation: orientation() }), local.class)}
        {...rest}
      />
    </ButtonGroupContext.Provider>
  );
}

export type ButtonGroupSeparatorProps = ComponentProps<"div"> & { class?: string };

/** Hairline между кнопками разных смысловых групп. Ось берётся у группы. */
export function ButtonGroupSeparator(props: ButtonGroupSeparatorProps) {
  const group = useContext(ButtonGroupContext);
  const [local, rest] = splitProps(props, ["class"]);

  // Разделитель идёт поперёк раскладки: в строке он вертикальный, в колонке —
  // горизонтальный.
  const horizontal = () => group?.orientation() === "vertical";

  return (
    <div
      data-slot="button-group-separator"
      role="separator"
      aria-orientation={horizontal() ? "horizontal" : "vertical"}
      class={cn(
        "shrink-0 self-stretch bg-border",
        horizontal() ? "h-px w-full" : "w-px",
        local.class,
      )}
      {...rest}
    />
  );
}

export type ButtonGroupTextProps = ComponentProps<"div"> & { class?: string };

/** Текстовая плашка внутри ряда кнопок: «или», единицы измерения, счётчик. */
export function ButtonGroupText(props: ButtonGroupTextProps) {
  const [local, rest] = splitProps(props, ["class"]);

  return (
    <div
      data-slot="button-group-text"
      class={cn(
        // Плашка не кликабельна и не должна выглядеть кнопкой: ступень `muted`
        // отличает её от соседних `bg-card`.
        "inline-flex items-center gap-2 rounded-md border border-border bg-muted px-4",
        "font-sans text-sm text-muted-foreground",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        local.class,
      )}
      {...rest}
    />
  );
}
