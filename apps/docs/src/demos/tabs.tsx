import { Card, CardContent, Stack, Tabs, TabsContent, TabsList, TabsTrigger } from "@stele-ui/ui";

export default function TabsDemo() {
  return (
    <Stack gap="lg">
      <Tabs defaultValue="props">
        <TabsList variant="line">
          <TabsTrigger value="props">Props</TabsTrigger>
          <TabsTrigger value="a11y">Accessibility</TabsTrigger>
          <TabsTrigger value="api">API</TabsTrigger>
        </TabsList>
        <TabsContent value="props">
          <p class="text-sm text-muted-foreground">
            Six options, four sizes, one radius of 4px.
          </p>
        </TabsContent>
        <TabsContent value="a11y">
          <p class="text-sm text-muted-foreground">
            Shooters, Home and End switch tabs without mice, Escape is not needed - focus
            It’s still on the active tab.
          </p>
        </TabsContent>
        <TabsContent value="api">
          <p class="text-sm text-muted-foreground">
            <span class="mono">defaultValue</span>, <span class="mono">value</span> and
            <span class="mono"> onChange</span> - like Kobalte.
          </p>
        </TabsContent>
      </Tabs>

      <Card variant="bordered">
        <CardContent class="pt-4">
          <Tabs defaultValue="day">
            <TabsList variant="pill">
              <TabsTrigger value="day">Day</TabsTrigger>
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="month">Month</TabsTrigger>
            </TabsList>
            <TabsContent value="day">
              <p class="text-sm text-muted-foreground">26 visits per day.</p>
            </TabsContent>
            <TabsContent value="week">
              <p class="text-sm text-muted-foreground">148 visits per week.</p>
            </TabsContent>
            <TabsContent value="month">
              <p class="text-sm text-muted-foreground">612 visits per month.</p>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </Stack>
  );
}
