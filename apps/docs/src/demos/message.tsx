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
        <MessageAvatar>YO</MessageAvatar>
        <MessageContent>
          <MessageHeader>
            <MessageAuthor>You</MessageAuthor>
            <MessageTime datetime="2026-11-29T12:04:00Z">12:04</MessageTime>
          </MessageHeader>
          <Bubble>
            <BubbleContent>Why does Solid update DOM faster than React?</BubbleContent>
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
            {/* The answer comes with a ready-made mark: paragraphs, list, code block.
                Steels live in BubbleContent for them, not in demo. */}
            <BubbleContent>
              <p>
                Solid compiles JSX into direct operations over DOM: no virtual tree,
                The point updates are responsible for the re-entry of components, too{" "}
                <code>createSignal</code>.
              </p>
              <p>What does this do in practice:</p>
              <ul>
                <li>Only the node that read the signal is updated;</li>
                <li>A list of thousands of lines does not be repainted in its entirety;</li>
                <li>The size of the bandage is smaller — there is no rendezvous of trees.</li>
              </ul>
              <p>
                Details — under section{" "}
                <a href="https://docs.solidjs.com/advanced-concepts/fine-grained-reactivity">
                  fine-grained reactivity
                </a>
                .
              </p>
              <pre>
                <code>{`const [count, setCount] = createSignal(0);\n// Only this node will be updated:\n<p>{count()}</p>`}</code>
              </pre>
            </BubbleContent>
          </Bubble>
          <MessageActions>
            <MessageAction aria-label="Copy Response">
              <Copy />
            </MessageAction>
            <MessageAction aria-label="Repeat Generation">
              <RefreshCw />
            </MessageAction>
            <MessageAction aria-label="Good answer" pressed>
              <ThumbsUp />
            </MessageAction>
            <MessageAction aria-label="Bad answer">
              <ThumbsDown />
            </MessageAction>
          </MessageActions>
        </MessageContent>
      </Message>

      {/* Service box: not a line, but a mark in the stream. */}
      <Message role="system">
        <MessageContent>
          <Bubble>
            <BubbleContent>Context reduced to the last 20 messages</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>

      {/* Instant string in narrow column: the bubble does not stretch the tape. */}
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
