import { Sparkles, Wrench } from "lucide-solid";
import { Bubble, BubbleContent, Marker } from "@stele-ui/ui";

export default function MarkerDemo() {
  return (
    <div class="flex w-full max-w-xl flex-col gap-4">
      {/* Sepator: divides the flow and is not its contents. */}
      <Marker label="Commencement of dialogue">Commencement of dialogue</Marker>

      <Bubble variant="filled">
        <BubbleContent>Check the assembly and run the tests</BubbleContent>
      </Bubble>

      {/* The tool step: icon plus signature. */}
      <Marker icon={<Wrench />} label="Tool Step: Test Launch">
        I’m running tests
      </Marker>

      {/* Note: It’s already the content of the tape, reading it as a regular text. */}
      <Marker variant="note">Model switched to Steel 4 · 14:32</Marker>

      <Marker icon={<Sparkles />} label="End of dialogue">
        End of dialogue
      </Marker>
    </div>
  );
}
