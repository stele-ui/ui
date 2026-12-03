import { ThumbsUp, Wrench } from "lucide-solid";
import {
  Bubble,
  BubbleAttachments,
  BubbleContent,
  BubbleReaction,
  BubbleReactions,
  Marker,
} from "@stele-ui/ui";

export default function BubbleDemo() {
  return (
    <div class="flex w-full max-w-xl flex-col gap-4">
      <Marker label="Начало диалога">Начало диалога</Marker>

      <Bubble variant="filled">
        <BubbleContent>Собери отчёт по метрикам за квартал</BubbleContent>
      </Bubble>

      <Bubble variant="outline">
        <BubbleContent>
          Отчёт готов: выручка выросла на 12 %, отток снизился до 3,4 %.
        </BubbleContent>
        <BubbleAttachments>
          <span class="rounded-xs border border-border bg-surface px-2 py-1 text-sm">
            q4-report.pdf
          </span>
        </BubbleAttachments>
        <BubbleReactions>
          <BubbleReaction icon={<ThumbsUp />} count={2} aria-label="Полезный ответ" pressed />
          <BubbleReaction icon={<Wrench />} aria-label="Нужны правки" />
        </BubbleReactions>
      </Bubble>

      {/* ghost — служебная вставка: не реплика, а пометка в потоке. */}
      <Bubble variant="ghost">
        <BubbleContent>Модель переключена на Stele 4</BubbleContent>
      </Bubble>
    </div>
  );
}
