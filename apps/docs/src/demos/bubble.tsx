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
      <Marker label="Commencement of dialogue">Commencement of dialogue</Marker>

      <Bubble variant="filled">
        <BubbleContent>Get the meth report from the block</BubbleContent>
      </Bubble>

      <Bubble variant="outline">
        <BubbleContent>
          The report is ready: revenue increased by 12%, and the flow dropped to 3.4%.
        </BubbleContent>
        <BubbleAttachments>
          <span class="rounded-xs border border-border bg-surface px-2 py-1 text-sm">
            q4-report.pdf
          </span>
        </BubbleAttachments>
        <BubbleReactions>
          <BubbleReaction icon={<ThumbsUp />} count={2} aria-label="A Useful Answer" pressed />
          <BubbleReaction icon={<Wrench />} aria-label="Need some adjustments" />
        </BubbleReactions>
      </Bubble>

      {/* ghost is a service entry: not a line, but a label in the stream. */}
      <Bubble variant="ghost">
        <BubbleContent>Model switched to Steel 4</BubbleContent>
      </Bubble>
    </div>
  );
}
