import {
  Bubble,
  BubbleContent,
  Message,
  MessageAvatar,
  MessageContent,
  TypingIndicator,
} from "@stele-ui/ui";

export default function TypingIndicatorDemo() {
  return (
    <div class="flex w-full max-w-xl flex-col gap-4">
      <Message role="assistant">
        <MessageAvatar>ST</MessageAvatar>
        <MessageContent>
          <Bubble>
            <BubbleContent>Считаю метрики за квартал…</BubbleContent>
          </Bubble>
          <TypingIndicator />
        </MessageContent>
      </Message>

      {/* Своя формулировка: подпись переводится под язык интерфейса. */}
      <TypingIndicator label="Ассистент набирает ответ" />

      {/* Узкая колонка: плашка не переносится и не растягивает ленту. */}
      <div class="flex w-40 flex-col gap-2 border-l border-border pl-3">
        <TypingIndicator />
        <TypingIndicator label="Думает" />
      </div>

      <p class="text-sm text-muted-foreground">
        При <code class="mono">prefers-reduced-motion: reduce</code> точки замирают, но подпись
        «Модель печатает» остаётся на экране: пустая плашка не сообщила бы ничего.
      </p>
    </div>
  );
}
