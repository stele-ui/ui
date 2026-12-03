import { Copy, RefreshCw, ThumbsDown, ThumbsUp } from "lucide-solid";
import {
  Bubble,
  BubbleContent,
  Message,
  MessageAction,
  MessageActions,
  MessageAuthor,
  MessageAvatar,
  MessageContent,
  MessageHeader,
  MessageTime,
} from "@stele-ui/ui";

export default function MessageDemo() {
  return (
    <div class="flex w-full max-w-2xl flex-col gap-6">
      <Message role="user">
        <MessageAvatar>ВЫ</MessageAvatar>
        <MessageContent>
          <MessageHeader>
            <MessageAuthor>Вы</MessageAuthor>
            <MessageTime datetime="2026-11-29T12:04:00Z">12:04</MessageTime>
          </MessageHeader>
          <Bubble>
            <BubbleContent>Почему Solid обновляет DOM быстрее React?</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>

      <Message role="assistant">
        <MessageAvatar>ST</MessageAvatar>
        <MessageContent>
          <MessageHeader>
            <MessageAuthor>Stele 4</MessageAuthor>
            <MessageTime datetime="2026-11-29T12:04:06Z">12:04</MessageTime>
          </MessageHeader>
          <Bubble>
            {/* Ответ приходит готовой разметкой: абзацы, список, блок кода.
                Стили для них живут в BubbleContent, а не в демо. */}
            <BubbleContent>
              <p>
                Solid компилирует JSX в прямые операции над DOM: виртуального дерева нет,
                повторного прохода по компонентам тоже. За точечные обновления отвечает{" "}
                <code>createSignal</code>.
              </p>
              <p>Что это даёт на практике:</p>
              <ul>
                <li>обновляется только тот узел, который прочитал сигнал;</li>
                <li>список из тысячи строк не перерисовывается целиком;</li>
                <li>размер бандла меньше — нет рантайма сравнения деревьев.</li>
              </ul>
              <p>
                Подробности — в разделе{" "}
                <a href="https://docs.solidjs.com/advanced-concepts/fine-grained-reactivity">
                  fine-grained reactivity
                </a>
                .
              </p>
              <pre>
                <code>{`const [count, setCount] = createSignal(0);\n// Обновится только этот узел:\n<p>{count()}</p>`}</code>
              </pre>
            </BubbleContent>
          </Bubble>
          <MessageActions>
            <MessageAction aria-label="Копировать ответ">
              <Copy />
            </MessageAction>
            <MessageAction aria-label="Повторить генерацию">
              <RefreshCw />
            </MessageAction>
            <MessageAction aria-label="Хороший ответ" pressed>
              <ThumbsUp />
            </MessageAction>
            <MessageAction aria-label="Плохой ответ">
              <ThumbsDown />
            </MessageAction>
          </MessageActions>
        </MessageContent>
      </Message>

      {/* Служебная вставка: не реплика, а пометка в потоке. */}
      <Message role="system">
        <MessageContent>
          <Bubble>
            <BubbleContent>Контекст сокращён до последних 20 сообщений</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>

      {/* Неразрывная строка в узкой колонке: пузырь не растягивает ленту. */}
      <div class="w-72">
        <Message role="user">
          <MessageContent>
            <Bubble>
              <BubbleContent>sha256:9f2c1d4b8e7a6f3c0d5e2b9a8c7f4e1d6b3a0c9f8e7d4b1a2c5f</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
      </div>
    </div>
  );
}
