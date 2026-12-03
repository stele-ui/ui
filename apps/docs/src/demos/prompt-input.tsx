import { createSignal, onCleanup, Show } from "solid-js";
import { Paperclip } from "lucide-solid";
import { Attachment, Button, PromptInput } from "@stele-ui/ui";

/** The long text to get the field to grow up to a few lines and the meter goes on. */
const NEAR_LIMIT =
  "Get the meth report from the quarter: the proceeds, the outflows, the cost of the attraction. " +
  "Compare to last quarter and show three major deviations. " +
  "Note separately that you need to check your hands and suggest what cuts you want " +
  "add to the next report.";

export default function PromptInputDemo() {
  const [value, setValue] = createSignal("");
  const [busy, setBusy] = createSignal(false);
  const [sent, setSent] = createSignal<string[]>([]);
  let timer: number | undefined;

  onCleanup(() => window.clearTimeout(timer));

  const send = (text: string) => {
    setSent((list) => [...list, text]);
    setValue("");
    setBusy(true);
    timer = window.setTimeout(() => setBusy(false), 2_000);
  };

  return (
    <div class="flex w-full max-w-xl flex-col gap-4">
      <PromptInput
        value={value()}
        onValueChange={setValue}
        busy={busy()}
        maxRows={6}
        maxLength={280}
        placeholder="Ask me something"
        submitLabel="Send Prompt"
        onSubmit={send}
        onStop={() => {
          window.clearTimeout(timer);
          setBusy(false);
        }}
        attachments={<Attachment name="brief.pdf" type="application/pdf" size={1_468_006} />}
      >
        <Button variant="ghost" size="icon-sm" aria-label="Attach File">
          <Paperclip aria-hidden="true" />
        </Button>
      </PromptInput>

      <p class="text-sm text-muted-foreground">
        Enter - send, Shift+Enter - move line. Field grows to six lines, then
        The internal spin-off is activated. The counter is set to 80% of the limit.
      </p>

      {/* The counter is at the limit: the numbers are yellow and the remaining remains are red. */}
      <PromptInput
        defaultValue={NEAR_LIMIT}
        maxLength={280}
        hint={false}
        submitLabel="Send a long prop"
        onSubmit={send}
      />

      {/* Field is off completely: no input or dispatch is working. */}
      <PromptInput
        defaultValue="This prompte is already sent and waiting for an answer"
        disabled
        hint={false}
        onSubmit={send}
      />

      <Show when={sent().length > 0}>
        <p class="text-sm">
          Sent: <span class="mono">{sent().join(" · ")}</span>
        </p>
      </Show>
    </div>
  );
}
