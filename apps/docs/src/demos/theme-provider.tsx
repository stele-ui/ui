import { createSignal, Show } from "solid-js";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Stack,
  ThemeProvider,
  ThemeToggle,
  useTheme,
} from "@stele-ui/ui";

/** What the context sees is the choice of user and actually the subject used. */
function ThemeReadout() {
  const theme = useTheme();
  return (
    <p class="text-sm text-muted-foreground">
      Choice: <span class="mono text-foreground">{theme.theme()}</span> · Application of:{" "}
      <span class="mono text-foreground">{theme.resolvedTheme()}</span>
    </p>
  );
}

/* The state of the inside of the provider: change of subject should not lose it - tree not
   Reassembly, only class changes `.dark` as at `<html>`. */
function StateProbe() {
  const [note, setNote] = createSignal("");

  return (
    <Stack gap="sm">
      <Input
        value={note()}
        onInput={(event) => setNote(event.currentTarget.value)}
        placeholder="Pick up something and change the subject"
        aria-label="Note"
      />
      <Show when={note()}>
        <p class="text-sm text-muted-foreground">
          The chin is in place: <span class="mono text-foreground">{note()}</span>
        </p>
      </Show>
    </Stack>
  );
}

export default function ThemeProviderDemo() {
  return (
    <ThemeProvider defaultTheme="system">
      <Stack gap="lg" class="max-w-[560px]">
        <Stack direction="horizontal" gap="md" align="center" wrap>
          <ThemeToggle />
          <ThemeReadout />
        </Stack>

        <StateProbe />

        <Card variant="bordered">
          <CardHeader>
            <CardTitle>How it works</CardTitle>
          </CardHeader>
          <CardContent>
            <ul class="flex list-none flex-col gap-2 p-0 text-sm text-muted-foreground">
              <li>The class .dark on html is the first to be written online.</li>
              <li>Without a choice, the theme is prefers-color-scheme.</li>
              <li>The user’s choice is in the localStorage under the steel-theme key.</li>
              <li>meta[name="theme-color"] Reads the calculated --background, not hex.</li>
            </ul>
          </CardContent>
        </Card>

        <p class="text-sm text-muted-foreground">
          Switch changes only class <span class="mono">.dark</span>: not marked
          The text is re-assembly, so the text and the open layers remain in place.
        </p>
      </Stack>
    </ThemeProvider>
  );
}
