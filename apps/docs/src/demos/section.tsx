import { Button, Section, Stack } from "@stele-ui/ui";

export default function SectionDemo() {
  return (
    <Stack gap="none">
      <Section
        id="ustanovka"
        spacing="sm"
        title="Installation"
        description="He’s a team and doesn’t need to be adjusted."
        actions={
          <Button size="sm" variant="ghost">
            Copy
          </Button>
        }
      >
        <p class="text-sm text-muted-foreground">
          Anchor <span class="mono">#ustanovka</span> Remembers the sticky 56px hat:
          The headline doesn’t go under it.
        </p>
      </Section>

      <Section
        id="ispolzovanie"
        spacing="sm"
        title="Usage"
        description="The title, description, actions, and contents — the hat is collected from what was passed on."
      >
        <p class="text-sm text-muted-foreground">
          Derogations — Steps <span class="mono">none / sm / md / lg</span>, they’re
          The text is consistent with the step of the page.
        </p>
      </Section>
    </Stack>
  );
}
