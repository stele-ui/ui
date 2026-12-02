import {
  createContext,
  createSignal,
  createUniqueId,
  onMount,
  Show,
  splitProps,
  useContext,
  type Accessor,
  type ComponentProps,
  type JSX,
} from "solid-js";
import { Check, CircleCheck } from "lucide-solid";
import { cn } from "../../lib/cn";
import { Button } from "./button";

/** Ответы анкеты: ключ — `name` вопроса, значение — выбранные `value`. */
export type QuestionnaireAnswers = Record<string, string[]>;

type QuestionnaireContextValue = { answered: Accessor<boolean> };
type QuestionContextValue = {
  name: Accessor<string>;
  multiple: Accessor<boolean>;
  answered: Accessor<boolean>;
};

const QuestionnaireContext = createContext<QuestionnaireContextValue>();
const QuestionContext = createContext<QuestionContextValue>();

export type QuestionnaireProps = Omit<ComponentProps<"form">, "onSubmit"> & {
  /** Заголовок анкеты. */
  title?: string;
  /** Пояснение к анкете. */
  description?: string;
  /** Подпись кнопки отправки. */
  submitLabel?: string;
  /** Анкета уже отвечена: варианты доступны только для чтения. */
  answered?: boolean;
  /** Текст подтверждения после ответа. */
  answeredLabel?: string;
  /** Вызывается с ответами: `{ вопрос: ["значение"] }`. */
  onSubmit?: (answers: QuestionnaireAnswers) => void;
  class?: string;
};

/**
 * Уточняющие вопросы к пользователю: список вопросов с одиночным или
 * множественным выбором и кнопкой «Отправить».
 *
 * Корень — настоящая `<form>`: «Отправить» работает и по Enter. В состоянии
 * «отвечено» варианты становятся `disabled`, а кнопка сменяется подтверждением.
 *
 * @example
 * ```tsx
 * <Questionnaire title="Уточню детали" onSubmit={(answers) => send(answers)}>
 *   <QuestionnaireQuestion question="Какой формат?" name="format">
 *     <QuestionnaireOption value="short">Коротко</QuestionnaireOption>
 *     <QuestionnaireOption value="full">Подробно</QuestionnaireOption>
 *   </QuestionnaireQuestion>
 * </Questionnaire>
 * ```
 */
export function Questionnaire(props: QuestionnaireProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "title",
    "description",
    "submitLabel",
    "answered",
    "answeredLabel",
    "onSubmit",
    "children",
  ]);

  const answered = () => Boolean(local.answered);
  const [ready, setReady] = createSignal(false);
  onMount(() => setReady(true));

  const handleSubmit = (event: Event & { currentTarget: HTMLFormElement }) => {
    event.preventDefault();
    if (!ready() || answered()) return;

    const data = new FormData(event.currentTarget);
    const answers: QuestionnaireAnswers = {};
    for (const [key, value] of data.entries()) {
      if (typeof value !== "string" || value === "") continue;
      (answers[key] ??= []).push(value);
    }
    local.onSubmit?.(answers);
  };

  return (
    <form
      data-slot="questionnaire"
      data-answered={answered() ? "" : undefined}
      onSubmit={handleSubmit}
      class={cn(
        "flex w-full flex-col gap-4 rounded-md border border-border bg-card p-4",
        local.class,
      )}
      {...rest}
    >
      <Show when={local.title || local.description}>
        <header data-slot="questionnaire-header" class="flex flex-col gap-1">
          <Show when={local.title}>
            <h3 data-slot="questionnaire-title" class="text-sm font-bold tracking-[0.02em]">
              {local.title}
            </h3>
          </Show>
          <Show when={local.description}>
            <p data-slot="questionnaire-description" class="text-sm text-muted-foreground">
              {local.description}
            </p>
          </Show>
        </header>
      </Show>

      <QuestionnaireContext.Provider value={{ answered }}>
        {/* До гидратации браузер не должен включать ответы в нативную отправку формы. */}
        <fieldset
          data-slot="questionnaire-questions"
          disabled={!ready()}
          class="m-0 flex min-w-0 flex-col gap-4 border-0 p-0"
        >
          {local.children}
        </fieldset>
      </QuestionnaireContext.Provider>

      <div data-slot="questionnaire-footer" aria-live="polite" class="flex items-center gap-2">
        <Show
          when={!answered()}
          fallback={
            <p
              data-slot="questionnaire-answered"
              class="flex items-center gap-2 text-sm text-muted-foreground"
            >
              <CircleCheck class="size-4 text-success" aria-hidden="true" />
              {local.answeredLabel ?? "Ответы отправлены"}
            </p>
          }
        >
          <Button data-slot="questionnaire-submit" type="submit" variant="primary" disabled={!ready()}>
            {local.submitLabel ?? "Отправить"}
          </Button>
        </Show>
      </div>
    </form>
  );
}

export type QuestionnaireQuestionProps = Omit<ComponentProps<"fieldset">, "name"> & {
  /** Текст вопроса. Он же — заголовок группы для скринридера. */
  question: string;
  /** Имя поля: под ним ответы приходят в `onSubmit`. */
  name: string;
  /** Пояснение под вопросом. */
  description?: string;
  /** Множественный выбор: чекбоксы вместо радиокнопок. */
  multiple?: boolean;
  class?: string;
};

/** Вопрос анкеты: `fieldset` с `legend`, `role="radiogroup"` или `role="group"`. */
export function QuestionnaireQuestion(props: QuestionnaireQuestionProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "question",
    "name",
    "description",
    "multiple",
    "children",
  ]);

  const legendId = createUniqueId();
  const parent = useContext(QuestionnaireContext);
  const multiple = () => Boolean(local.multiple);
  const answered = () => parent?.answered() ?? false;

  return (
    <fieldset
      data-slot="questionnaire-question"
      data-multiple={multiple() ? "" : undefined}
      role={multiple() ? "group" : "radiogroup"}
      aria-labelledby={legendId}
      // У fieldset по умолчанию min-width: min-content — из-за этого ломается обрезка текста.
      class={cn("flex min-w-0 flex-col gap-2 border-0 p-0", local.class)}
      {...rest}
    >
      <legend
        id={legendId}
        data-slot="questionnaire-legend"
        class="p-0 text-sm font-bold tracking-[0.02em]"
      >
        {local.question}
      </legend>

      <Show when={local.description}>
        <p data-slot="questionnaire-question-description" class="text-sm text-muted-foreground">
          {local.description}
        </p>
      </Show>

      <QuestionContext.Provider
        value={{ name: () => local.name, multiple, answered }}
      >
        <div data-slot="questionnaire-options" class="flex flex-col gap-1">
          {local.children}
        </div>
      </QuestionContext.Provider>
    </fieldset>
  );
}

export type QuestionnaireOptionProps = Omit<ComponentProps<"label">, "children" | "onChange"> & {
  /** Значение варианта: попадает в ответы. */
  value: string;
  /** Подпись варианта. */
  children?: JSX.Element;
  /** Заблокировать отдельный вариант. */
  disabled?: boolean;
  checked?: boolean;
  /** Предвыбранный вариант в неуправляемом режиме. */
  defaultChecked?: boolean;
  onChange?: JSX.EventHandler<HTMLInputElement, Event>;
};

/**
 * Вариант ответа: скрытый нативный `radio`/`checkbox` и монохромный
 * индикатор. Нативный контрол оставляет браузеру клавиатуру, формы и
 * скринридер, а стрелки внутри группы работают без единой строки скрипта.
 */
export function QuestionnaireOption(props: QuestionnaireOptionProps) {
  const [local, rest] = splitProps(props, [
    "class",
    "value",
    "children",
    "disabled",
    "checked",
    "defaultChecked",
    "onChange",
  ]);

  const question = useContext(QuestionContext);
  const multiple = () => question?.multiple() ?? false;
  const disabled = () => local.disabled ?? question?.answered() ?? false;

  return (
    <label
      data-slot="questionnaire-option"
      class={cn(
        "flex items-start gap-2.5 rounded-md border border-transparent px-2 py-1.5 text-sm",
        "transition-colors duration-fast ease-out",
        "hover:bg-surface has-[:checked]:border-border has-[:checked]:bg-tag",
        "has-[:disabled]:cursor-default has-[:disabled]:opacity-70",
        local.class,
      )}
      {...rest}
    >
      <span
        data-slot="questionnaire-indicator"
        class={cn(
          "mt-0.5 grid size-4 shrink-0 place-items-center border border-input bg-card",
          "transition-colors duration-fast ease-out",
          "has-[:checked]:border-primary has-[:checked]:bg-primary",
          "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
          multiple() ? "rounded-xs" : "rounded-full",
        )}
      >
        <input
          data-slot="questionnaire-control"
          // Нативный контрол растянут на индикатор и прозрачен: браузер оставляет
          // себе клавиатуру, формы и скринридер, а фокус ловит `has-[:focus-visible]`
          // на видимой рамке. `sr-only` так не умеет — он уводит контрол из кадра.
          class={cn(
            "peer size-full appearance-none opacity-0",
            disabled() ? "cursor-default" : "cursor-pointer",
          )}
          type={multiple() ? "checkbox" : "radio"}
          name={question?.name()}
          value={local.value}
          checked={local.checked ?? local.defaultChecked}
          ref={(el) => {
            if (local.defaultChecked !== undefined) el.defaultChecked = local.defaultChecked;
          }}
          disabled={disabled()}
          onChange={local.onChange}
        />
        <Show
          when={multiple()}
          fallback={
            <span
              aria-hidden="true"
              class="size-1.5 rounded-full bg-primary-foreground opacity-0 peer-checked:opacity-100"
            />
          }
        >
          <Check
            class="size-3 text-primary-foreground opacity-0 peer-checked:opacity-100"
            aria-hidden="true"
          />
        </Show>
      </span>

      <span data-slot="questionnaire-option-label" class="min-w-0 flex-1">
        {local.children}
      </span>
    </label>
  );
}
