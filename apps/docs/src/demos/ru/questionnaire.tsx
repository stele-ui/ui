import { createSignal, Show } from "solid-js";
import {
  Button,
  Questionnaire,
  QuestionnaireOption,
  QuestionnaireQuestion,
  type QuestionnaireAnswers,
} from "@stele-ui/ui";

export default function QuestionnaireDemo() {
  const [answers, setAnswers] = createSignal<QuestionnaireAnswers>({});
  const [answered, setAnswered] = createSignal(false);

  const submit = (value: QuestionnaireAnswers) => {
    setAnswers(value);
    setAnswered(true);
  };

  return (
    <div class="flex w-full max-w-xl flex-col gap-4">
      <Questionnaire
        title="Уточню, прежде чем продолжить"
        description="Ответы уйдут в модель как часть контекста диалога."
        answered={answered()}
        onSubmit={submit}
      >
        <QuestionnaireQuestion
          question="Какой формат ответа нужен?"
          name="format"
          description="Один вариант: стрелки переключают, Enter отправляет."
        >
          <QuestionnaireOption value="short">Коротко — одна мысль</QuestionnaireOption>
          <QuestionnaireOption value="full">
            Подробно — с примерами кода, ссылками на исходники и разбором того, почему решение
            выбрано именно такое
          </QuestionnaireOption>
          <QuestionnaireOption value="code">Только код</QuestionnaireOption>
          <QuestionnaireOption value="bench" disabled>
            С замерами на моём стенде — пока недоступно
          </QuestionnaireOption>
        </QuestionnaireQuestion>

        <QuestionnaireQuestion question="Что добавить?" name="extra" multiple>
          <QuestionnaireOption value="sources">Источники</QuestionnaireOption>
          <QuestionnaireOption value="benchmarks">Замеры производительности</QuestionnaireOption>
          <QuestionnaireOption value="tests">Тесты</QuestionnaireOption>
        </QuestionnaireQuestion>
      </Questionnaire>

      <Show
        when={answered()}
        fallback={
          <p class="text-sm text-muted-foreground">
            В состоянии «отвечено» варианты блокируются, а кнопка сменяется подтверждением.
          </p>
        }
      >
        <div class="flex flex-wrap items-center gap-3">
          <p class="mono text-sm text-muted-foreground">{JSON.stringify(answers())}</p>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setAnswers({});
              setAnswered(false);
            }}
          >
            Заполнить заново
          </Button>
        </div>
      </Show>
    </div>
  );
}
