import {
  For,
  Show,
  createContext,
  createEffect,
  createSignal,
  createUniqueId,
  onCleanup,
  onMount,
  splitProps,
  useContext,
  type Accessor,
  type ComponentProps,
  type JSX,
} from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

/**
 * Field is the support component of the Form and Entry group.
 *
 * Objective: To rid the consumer of the hand tape `id`, `for`,
 * `aria-describedby` and `aria-invalid`I. Steel controllers(`Input`, `Textarea`,
 * `NativeSelect`, `Select`, `Combobox`, `Slider`...) read the context themselves
 * and then they set the right attributes, so the mark remains flat:
 *
 * ```tsx
 * <Field invalid={!!error()}>
 *   <FieldLabel>Email</FieldLabel>
 *   <Input type="email" />
 *   <FieldDescription>Work address</FieldDescription>
 *   <FieldError>{error()}</FieldError>
 * </Field>
 * ```
 *
 * The context is also visible(`useField`), The following are the main features of the test (i.e., the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test of the test procedure of the test procedure of the test procedure of the test procedure of the test procedure of the test procedure of the test procedure of the test procedure of the test procedure of the test procedure of the test procedure of the test procedure of the test procedure of the test procedure of the test procedure of the competent authorities
 * I got the same ligament free of charge.
 */
export type FieldContextValue = {
  /** id counterlock inside the field — looking at it `label[for]`. */
  controlId: string;
  /** id field tags — need counterlocks that `label[for]` does not (see para. `SelectTrigger`). */
  labelId: string;
  /** id clues; hits `aria-describedby`, only if the clue is not shown. */
  descriptionId: string;
  /** id text of error; hits `aria-describedby`, only if the error is painted. */
  errorId: string;
  /** The field is marked wrong — the controller gets `aria-invalid`. */
  invalid: Accessor<boolean>;
  /** Field off - Control gets `disabled`. */
  disabled: Accessor<boolean>;
  hasDescription: Accessor<boolean>;
  hasError: Accessor<boolean>;
  setHasDescription: (value: boolean) => void;
  setHasError: (value: boolean) => void;
};

const FieldContext = createContext<FieldContextValue>();

/** Returns the nearest field or `undefined`, if the controls are outside `<Field>`. */
export function useField(): FieldContextValue | undefined {
  return useContext(FieldContext);
}

/**
 * He’s collecting `aria-describedby` from the clue and the error.
 *
 * We refer only to the actually-painted elements: “bore“ id in
 * `aria-describedby` Makes the screenr keep silent about the clue that
 * It’s gonna be late, and it’s gonna be a problem to debugging.
 */
export function fieldDescribedBy(field: FieldContextValue | undefined): string | undefined {
  if (!field) return undefined;
  const ids = [
    field.hasDescription() ? field.descriptionId : undefined,
    field.hasError() ? field.errorId : undefined,
  ].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

/** Sticks the outside `aria-describedby` with automatic. */
export function mergeDescribedBy(
  external: string | undefined,
  field: FieldContextValue | undefined,
): string | undefined {
  const merged = [external, fieldDescribedBy(field)].filter(Boolean).join(" ");
  return merged.length > 0 ? merged : undefined;
}

/**
 * Sticks the outside `aria-labelledby` c with id field tags.
 *
 * You need to go where you want to go `label[for]` Not working: the primitive itself is putting the counterol
 * `aria-labelledby` And this attribute is based on the rules of calculation
 * The name that is available interrupts the native connection to `<label>`That’s how she acts
 * `Select` in Kobalte, no sticker, field without name, and screenr
 * reads only the current value.
 */
export function mergeLabelledBy(
  external: string | undefined,
  field: FieldContextValue | undefined,
): string | undefined {
  const merged = [external, field?.labelId].filter(Boolean).join(" ");
  return merged.length > 0 ? merged : undefined;
}

export const fieldVariants = cva("group/field flex w-full min-w-0", {
  variants: {
    orientation: {
      vertical: "flex-col gap-2",
      horizontal: "flex-row items-center gap-3",
      /** On a narrow screen, a column, from `sm` - A line. */
      responsive: "flex-col gap-2 sm:flex-row sm:items-center sm:gap-3",
    },
  },
  defaultVariants: { orientation: "vertical" },
});

export type FieldProps = Omit<ComponentProps<"div">, "id"> &
  VariantProps<typeof fieldVariants> & {
    /** A clear id counterol; default generated. */
    id?: string;
    /** Field error: Control inside gets `aria-invalid`. */
    invalid?: boolean;
    /** Field lock: Control inside `disabled`. */
    disabled?: boolean;
    class?: string;
  };

/** Field root: it holds the context and position of the “mark ~ control ~ clue“. */
export function Field(props: FieldProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "id",
    "orientation",
    "invalid",
    "disabled",
    "children",
  ]);

  const uid = createUniqueId();
  const [hasDescription, setHasDescription] = createSignal(false);
  const [hasError, setHasError] = createSignal(false);

  const context: FieldContextValue = {
    controlId: local.id ?? `field-${uid}`,
    labelId: `field-${uid}-label`,
    descriptionId: `field-${uid}-description`,
    errorId: `field-${uid}-error`,
    invalid: () => local.invalid ?? false,
    disabled: () => local.disabled ?? false,
    hasDescription,
    hasError,
    setHasDescription,
    setHasError,
  };

  return (
    <FieldContext.Provider value={context}>
      <div
        data-slot="field"
        role="group"
        data-orientation={local.orientation ?? "vertical"}
        data-invalid={local.invalid ? "" : undefined}
        data-disabled={local.disabled ? "" : undefined}
        class={cn(fieldVariants({ orientation: local.orientation }), local.class)}
        {...rest}
      >
        {local.children}
      </div>
    </FieldContext.Provider>
  );
}

export type FieldLabelProps = ComponentProps<"label"> & { class?: string };

/**
 * Field mark. `for` is automatically set, as is `for` by counter-oil `id`.
 * `id` Marks are also placed: reference is made to the label `aria-labelledby` of which
 * A counterlock where a native connection doesn’t work.
 */
export function FieldLabel(props: FieldLabelProps) {
  const field = useField();
  const [local, rest] = splitProps(props, ["class", "for", "id"]);

  return (
    <label
      data-slot="field-label"
      id={local.id ?? field?.labelId}
      for={local.for ?? field?.controlId}
      class={cn(
        "flex w-fit items-center gap-2 text-sm leading-none font-medium text-foreground select-none",
        "group-data-disabled/field:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}

export type FieldDescriptionProps = ComponentProps<"p"> & { class?: string };

/** The clue under the sleeve: it goes to `aria-describedby` automatically. */
export function FieldDescription(props: FieldDescriptionProps) {
  const field = useField();
  const [local, rest] = splitProps(props, ["class"]);

  onMount(() => {
    field?.setHasDescription(true);
    onCleanup(() => field?.setHasDescription(false));
  });

  return (
    <p
      data-slot="field-description"
      id={field?.descriptionId}
      class={cn(
        // `m-0` - Not reinsurance: field is a flex column with a step of 8px, but
        // Environment (prose doc, any CSS) can hang on `<p>` theirs
        // They’re all coming together `gap` And break the rhythm of shape.
        "m-0 text-sm text-muted-foreground",
        "group-data-disabled/field:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}

export type FieldErrorProps = ComponentProps<"p"> & {
  /** The weight of valdiator errors (SANDard Schema / TanStack Form / React Hoc Form) is the same as the one used for the first time. */
  errors?: Array<{ message?: string } | string | undefined>;
  class?: string;
};

/**
 * Error text: Refusing only when the contents are not empty: empty paragraph
 * breaks the retreats and adds to `aria-describedby` a dead link.
 *
 * Supports as Direct `children`, as well as the array `errors`:: empty and
 * Repeated messages are filtered, one message is printed,
 * Several — List `<ul class="list-disc pl-4">`.
 *
 * The text is monitored by the effect, not by the effect `onMount`: error usually
 * appears after the first drawing, and `aria-describedby` I have to
 * to show up with her.
 */
export function FieldError(props: FieldErrorProps) {
  const field = useField();
  const [local, rest] = splitProps(props, ["class", "children", "errors"]);

  const uniqueErrors = (): string[] => {
    if (!local.errors?.length) return [];
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of local.errors) {
      const msg = typeof item === "string" ? item.trim() : item?.message?.trim();
      if (msg && !seen.has(msg)) {
        seen.add(msg);
        list.push(msg);
      }
    }
    return list;
  };

  const rendered: Accessor<JSX.Element | undefined> = () => {
    if (local.children) return local.children;
    const messages = uniqueErrors();
    if (messages.length === 0) return undefined;
    if (messages.length === 1) return messages[0];
    return (
      <ul class="list-disc pl-4">
        <For each={messages}>{(msg) => <li>{msg}</li>}</For>
      </ul>
    );
  };

  createEffect(() => {
    field?.setHasError(Boolean(rendered()));
    onCleanup(() => field?.setHasError(false));
  });

  return (
    <Show when={rendered()}>
      <p
        data-slot="field-error"
        id={field?.errorId}
        role="alert"
        class={cn("m-0 text-sm text-destructive", local.class)}
        {...rest}
      >
        {rendered()}
      </p>
    </Show>
  );
}

export type FieldContentProps = ComponentProps<"div"> & { class?: string };

/** The control wrapper when you need a block on the right next to it (button, counter). */
export function FieldContent(props: FieldContentProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div data-slot="field-content" class={cn("flex flex-1 flex-col gap-1", local.class)} {...rest} />
  );
}

export type FieldTitleProps = ComponentProps<"div"> & { class?: string };

/** The Heading inside the field — When the Mark Is Not `<label>`, and the group’s signature. */
export function FieldTitle(props: FieldTitleProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div
      data-slot="field-title"
      class={cn("text-sm font-medium text-foreground", local.class)}
      {...rest}
    />
  );
}

export type FieldGroupProps = ComponentProps<"div"> & { class?: string };

/** Forming field set: sets a vertical rhythm between them. */
export function FieldGroup(props: FieldGroupProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <div data-slot="field-group" class={cn("flex w-full flex-col gap-5", local.class)} {...rest} />
  );
}

export type FieldSetProps = ComponentProps<"fieldset"> & { class?: string };

/** Field group with a generic title - semantic `<fieldset>`. */
export function FieldSet(props: FieldSetProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <fieldset
      data-slot="field-set"
      class={cn("flex min-w-0 flex-col gap-4 border-0 p-0", local.class)}
      {...rest}
    />
  );
}

export type FieldLegendProps = ComponentProps<"legend"> & { class?: string };

/** Heading `<fieldset>`: mono-campus de-discharge as a technical signature. */
export function FieldLegend(props: FieldLegendProps) {
  const [local, rest] = splitProps(props, ["class"]);
  return (
    <legend data-slot="field-legend" class={cn("label-mono mb-1 p-0", local.class)} {...rest} />
  );
}

export type FieldSeparatorProps = ComponentProps<"div"> & { class?: string };

/**
 * A divider between the shape units.
 * If transmitted `children`, drawing a centralized signature on the top `hairline`.
 */
export function FieldSeparator(props: FieldSeparatorProps) {
  const [local, rest] = splitProps(props, ["class", "children"]);
  return (
    <div
      data-slot="field-separator"
      role="separator"
      data-content={local.children ? "" : undefined}
      class={cn(
        local.children ? "relative my-2 flex items-center justify-center" : "hairline my-1",
        local.class,
      )}
      {...rest}
    >
      <Show when={local.children}>
        <div class="hairline absolute inset-x-0 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <span
          data-slot="field-separator-content"
          class="relative bg-background px-2 text-sm text-muted-foreground"
        >
          {local.children}
        </span>
      </Show>
    </div>
  );
}
