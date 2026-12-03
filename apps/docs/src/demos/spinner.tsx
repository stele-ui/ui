import { Show, createSignal } from "solid-js";
import { Button, Spinner } from "@stele-ui/ui";

export default function SpinnerDemo() {
  const [saving, setSaving] = createSignal(false);

  const save = () => {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 1500);
  };

  return (
    <div class="flex w-full max-w-md flex-col gap-6">
      <div class="flex flex-wrap items-center gap-x-8 gap-y-3">
        <span class="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner size="sm" /> sm
        </span>
        <span class="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner size="md" /> md
        </span>
        <span class="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner size="lg" /> lg
        </span>
        <span class="flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner variant="dots" size="lg" /> Points
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        {/* Live button: the indicator appears in a click and lives for 1.5 seconds. */}
        <Button variant="primary" disabled={saving()} onClick={save}>
          {saving() ? (
            <>
              <Spinner size="sm" class="text-primary-foreground" />
              Save
            </>
          ) : (
            "Save"
          )}
        </Button>

        {/* The same state is static: the color of the indicator is derived from the text
            The buttons, so on the inverted background, it remains visible. */}
        <Button variant="primary" disabled>
          <Spinner size="sm" class="text-primary-foreground" />
          Sending
        </Button>

        <Spinner label="server sync" />
      </div>

      <Show when={saving()}>
        <p class="m-0 text-sm text-muted-foreground">
          The button is locked while the storage is ongoing: a repeat click will not break anything.
        </p>
      </Show>
    </div>
  );
}
