import { Sparkles, Wrench } from "lucide-solid";
import { Bubble, BubbleContent, Marker } from "@stele-ui/ui";

export default function MarkerDemo() {
  return (
    <div class="flex w-full max-w-xl flex-col gap-4">
      {/* separator: делит поток и не является его содержимым. */}
      <Marker label="Начало диалога">Начало диалога</Marker>

      <Bubble variant="filled">
        <BubbleContent>Проверь сборку и прогони тесты</BubbleContent>
      </Bubble>

      {/* Шаг инструмента: иконка плюс подпись. */}
      <Marker icon={<Wrench />} label="Шаг инструмента: запуск тестов">
        Запускаю тесты
      </Marker>

      {/* note: это уже содержимое ленты, его читает скринридер как обычный текст. */}
      <Marker variant="note">Модель переключена на Stele 4 · 14:32</Marker>

      <Marker icon={<Sparkles />} label="Конец диалога">
        Конец диалога
      </Marker>
    </div>
  );
}
