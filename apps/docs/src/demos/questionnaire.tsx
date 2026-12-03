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
        title="I’ll make it clear before I go on"
        description="The answers will go into the model as part of the context of the dialogue."
        answered={answered()}
        onSubmit={submit}
      >
        <QuestionnaireQuestion
          question="What format is needed?"
          name="format"
          description="One option: the arrows switch, the Enter sends."
        >
          <QuestionnaireOption value="short">Short - A Thought</QuestionnaireOption>
          <QuestionnaireOption value="full">
            Detailed — with examples of code, references to source and consideration of why the decision
            This is the one you’re going to choose
          </QuestionnaireOption>
          <QuestionnaireOption value="code">Code only</QuestionnaireOption>
          <QuestionnaireOption value="bench" disabled>
            With the measurements on my stand, it’s not yet available
          </QuestionnaireOption>
        </QuestionnaireQuestion>

        <QuestionnaireQuestion question="What do you want me to say?" name="extra" multiple>
          <QuestionnaireOption value="sources">Sources</QuestionnaireOption>
          <QuestionnaireOption value="benchmarks">Productivity measurements</QuestionnaireOption>
          <QuestionnaireOption value="tests">Tests</QuestionnaireOption>
        </QuestionnaireQuestion>
      </Questionnaire>

      <Show
        when={answered()}
        fallback={
          <p class="text-sm text-muted-foreground">
            In the “reacted“ state, the options are blocked and the button is replaced by confirmation.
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
            Fill in
          </Button>
        </div>
      </Show>
    </div>
  );
}
