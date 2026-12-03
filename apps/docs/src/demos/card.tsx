import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@stele-ui/ui";

export default function CardDemo() {
  return (
    <div class="grid gap-4 md:grid-cols-2">
      <Card variant="bordered">
        <CardHeader>
          <CardTitle>Stele UI</CardTitle>
          <CardDescription>The monochrome library for SolidJS on Tailwind CSS v4.</CardDescription>
        </CardHeader>
        <CardContent class="text-sm text-muted-foreground">
          The components for SolidJS: Conduct and Accessibility are Kobalte.
        </CardContent>
        <CardFooter>
          <Button variant="primary" size="sm">
            Set
          </Button>
          <Button variant="ghost" size="sm">
            Documentation
          </Button>
        </CardFooter>
      </Card>

      <Card variant="hover">
        <CardHeader>
          <CardTitle>Home Option</CardTitle>
          <CardDescription>Boundary is displayed in guidance.</CardDescription>
          <CardAction>
            <Badge variant="secondary">v0.1.0</Badge>
          </CardAction>
        </CardHeader>
        <CardContent class="text-sm text-muted-foreground">
          For click cards grids: As long as the crutch is near, the extra lines are ringing.
        </CardContent>
      </Card>

      <Card variant="plain">
        <CardHeader>
          <CardTitle>Plan</CardTitle>
          <CardDescription>Without a boundary, only the step of the surface.</CardDescription>
        </CardHeader>
        <CardContent class="text-sm text-muted-foreground">
          For the block inside another card where the second frame would give a double line.
        </CardContent>
      </Card>

      <Card variant="bordered">
        <CardHeader>
          <CardTitle>Indicators</CardTitle>
          <CardDescription>In the last 30 days,</CardDescription>
          <CardAction>
            <Badge variant="outline">Report</Badge>
          </CardAction>
        </CardHeader>
        <CardContent class="flex items-baseline gap-2">
          <span class="mono text-2xl font-bold text-foreground">3 977</span>
          <span class="text-sm text-muted-foreground">monthly requests</span>
        </CardContent>
      </Card>
    </div>
  );
}
