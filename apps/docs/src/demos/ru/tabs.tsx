import { Card, CardContent, Stack, Tabs, TabsContent, TabsList, TabsTrigger } from "@stele-ui/ui";

export default function TabsDemo() {
  return (
    <Stack gap="lg">
      <Tabs defaultValue="props">
        <TabsList variant="line">
          <TabsTrigger value="props">Пропсы</TabsTrigger>
          <TabsTrigger value="a11y">Доступность</TabsTrigger>
          <TabsTrigger value="api">API</TabsTrigger>
        </TabsList>
        <TabsContent value="props">
          <p class="text-sm text-muted-foreground">
            Шесть вариантов, четыре размера, один радиус 4px.
          </p>
        </TabsContent>
        <TabsContent value="a11y">
          <p class="text-sm text-muted-foreground">
            Стрелки, Home и End переключают вкладки без мыши, Escape не нужен — фокус
            остаётся на активной вкладке.
          </p>
        </TabsContent>
        <TabsContent value="api">
          <p class="text-sm text-muted-foreground">
            <span class="mono">defaultValue</span>, <span class="mono">value</span> и
            <span class="mono"> onChange</span> — как в Kobalte.
          </p>
        </TabsContent>
      </Tabs>

      <Card variant="bordered">
        <CardContent class="pt-4">
          <Tabs defaultValue="day">
            <TabsList variant="pill">
              <TabsTrigger value="day">День</TabsTrigger>
              <TabsTrigger value="week">Неделя</TabsTrigger>
              <TabsTrigger value="month">Месяц</TabsTrigger>
            </TabsList>
            <TabsContent value="day">
              <p class="text-sm text-muted-foreground">26 визитов за сутки.</p>
            </TabsContent>
            <TabsContent value="week">
              <p class="text-sm text-muted-foreground">148 визитов за неделю.</p>
            </TabsContent>
            <TabsContent value="month">
              <p class="text-sm text-muted-foreground">612 визитов за месяц.</p>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </Stack>
  );
}
