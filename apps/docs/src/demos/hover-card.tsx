import { HoverCard, HoverCardContent, HoverCardTrigger } from "@stele-ui/ui";

export default function HoverCardDemo() {
  return (
    <p class="max-w-md text-sm leading-relaxed">
      Open a brief on{" "}
      <HoverCard>
        <HoverCardTrigger as="button" type="button" class="underline underline-offset-2">
          Stele UI theme
        </HoverCardTrigger>
        <HoverCardContent>
          <p class="text-sm font-bold">Stele UI theme</p>
          <p class="mt-2 text-sm text-muted-foreground">
            The grey scale, the 1px boundaries, the radius of 2 and 4px, Inter and JetBrains Mono.
          </p>
          <p class="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">
            Shadows are marked by the pop-up layers.
          </p>
        </HoverCardContent>
      </HoverCard>.
    </p>
  );
}
