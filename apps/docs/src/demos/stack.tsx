import { Button, Card, CardContent, CardHeader, CardTitle, Stack } from "@stele-ui/ui";

export default function StackDemo() {
  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <p class="label-mono">vertical · gap=sm</p>
        <p class="text-sm text-foreground">Block Header</p>
        <p class="text-sm text-muted-foreground">Description under the heading.</p>
      </Stack>

      {/* Base line holds a row with different pins: number and signature standing
          On the same line, although their size varies. */}
      <Stack direction="horizontal" gap="sm" align="baseline">
        <span class="text-xl font-bold text-foreground">1 284</span>
        <span class="text-sm text-muted-foreground">24-hour requests</span>
        <span class="label-mono ms-auto">align=baseline</span>
      </Stack>

      <Stack direction="horizontal" gap="sm" align="center" justify="between">
        <span class="text-sm text-muted-foreground">Line with Actions</span>
        <Stack direction="horizontal" gap="xs" align="center">
          <Button variant="ghost" size="sm">
            Cancel
          </Button>
          <Button variant="primary" size="sm">
            Save
          </Button>
        </Stack>
      </Stack>

      <Stack direction="horizontal" gap="md" wrap>
        <Card variant="bordered" class="w-40">
          <CardHeader>
            <CardTitle>First</CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-muted-foreground">Moved to line.</p>
          </CardContent>
        </Card>
        <Card variant="bordered" class="w-40">
          <CardHeader>
            <CardTitle>Second</CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-muted-foreground">It’s a gap step.</p>
          </CardContent>
        </Card>
        <Card variant="bordered" class="w-40">
          <CardHeader>
            <CardTitle>Third</CardTitle>
          </CardHeader>
          <CardContent>
            <p class="text-sm text-muted-foreground">On a narrow screen, lower.</p>
          </CardContent>
        </Card>
      </Stack>
    </Stack>
  );
}
