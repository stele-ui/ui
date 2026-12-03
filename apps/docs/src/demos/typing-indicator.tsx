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
            <BubbleContent>I count the metrics a block...</BubbleContent>
          </Bubble>
          <TypingIndicator />
        </MessageContent>
      </Message>

      {/* The wording is: the signature is translated into the interface language. */}
      <TypingIndicator label="Assistant dials up the answer" />

      {/* Narrow column: The cap does not move or stretch the tape. */}
      <div class="flex w-40 flex-col gap-2 border-l border-border pl-3">
        <TypingIndicator />
        <TypingIndicator label="Thinks" />
      </div>

      <p class="text-sm text-muted-foreground">
        Prix <code class="mono">prefers-reduced-motion: reduce</code> Dots are still, but signature
        The Model Prints stays on the screen: an empty cap wouldn’t report anything.
      </p>
    </div>
  );
}
