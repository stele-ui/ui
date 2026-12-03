import { createSignal } from "solid-js";
import { Button, Progress } from "@stele-ui/ui";

export default function ProgressDemo() {
  const [value, setValue] = createSignal(35);

  const add = (step: number) => setValue((current) => Math.min(100, current + step));

  return (
    <div class="flex w-full max-w-md flex-col gap-6">
      <Progress value={value()} label="Загрузка файла stele-ui-0.2.zip" showValue />

      <div class="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => add(15)}>
          +15%
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setValue(0)}>
          Сбросить
        </Button>
      </div>

      {/* Края диапазона: на нуле заполнения нет вовсе, на 100 оно занимает весь
          трек. Оба случая — самые ломкие, поэтому стоят в примере отдельно. */}
      <div class="flex flex-col gap-4">
        <Progress value={0} label="Очередь пуста" showValue />
        <Progress value={100} label="Сборка документации" showValue />
      </div>

      {/* Длительность неизвестна: полоса пульсирует и не врёт про проценты. */}
      <Progress indeterminate label="Ищем обновления" />

      {/* Свой диапазон: не проценты, а шаги пайплайна. */}
      <Progress value={3} min={0} max={7} label="Шаги пайплайна" size="lg" showValue />
      <Progress value={2} min={0} max={7} label="Тонкая полоса" size="sm" showValue />
    </div>
  );
}
