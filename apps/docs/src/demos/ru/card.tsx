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
          <CardDescription>Монохромный кит для SolidJS на Tailwind CSS v4.</CardDescription>
        </CardHeader>
        <CardContent class="text-sm text-muted-foreground">
          Компоненты для SolidJS с общей монохромной темой. Поведение и доступность — Kobalte.
        </CardContent>
        <CardFooter>
          <Button variant="primary" size="sm">
            Установить
          </Button>
          <Button variant="ghost" size="sm">
            Документация
          </Button>
        </CardFooter>
      </Card>

      <Card variant="hover">
        <CardHeader>
          <CardTitle>Вариант hover</CardTitle>
          <CardDescription>Граница проявляется при наведении.</CardDescription>
          <CardAction>
            <Badge variant="secondary">v0.1.0</Badge>
          </CardAction>
        </CardHeader>
        <CardContent class="text-sm text-muted-foreground">
          Для сеток кликабельных карточек: пока курсор рядом, лишние линии не «звенят».
        </CardContent>
      </Card>

      <Card variant="plain">
        <CardHeader>
          <CardTitle>Вариант plain</CardTitle>
          <CardDescription>Без границы — только ступень поверхности.</CardDescription>
        </CardHeader>
        <CardContent class="text-sm text-muted-foreground">
          Для блока внутри другой карточки, где вторая рамка дала бы двойную линию.
        </CardContent>
      </Card>

      <Card variant="bordered">
        <CardHeader>
          <CardTitle>Показатели</CardTitle>
          <CardDescription>За последние 30 дней</CardDescription>
          <CardAction>
            <Badge variant="outline">отчёт</Badge>
          </CardAction>
        </CardHeader>
        <CardContent class="flex items-baseline gap-2">
          <span class="mono text-2xl font-bold text-foreground">3 977</span>
          <span class="text-sm text-muted-foreground">запросов в месяц</span>
        </CardContent>
      </Card>
    </div>
  );
}
