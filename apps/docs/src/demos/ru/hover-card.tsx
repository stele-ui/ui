import { HoverCard, HoverCardContent, HoverCardTrigger } from "@stele-ui/ui";

export default function HoverCardDemo() {
  return (
    <p class="max-w-md text-sm leading-relaxed">
      Откройте краткую справку о{" "}
      <HoverCard>
        <HoverCardTrigger as="button" type="button" class="underline underline-offset-2">
          теме Stele UI
        </HoverCardTrigger>
        <HoverCardContent>
          <p class="text-sm font-bold">Тема Stele UI</p>
          <p class="mt-2 text-sm text-muted-foreground">
            Шкала серого, границы 1px, радиусы 2 и 4px, Inter и JetBrains Mono.
          </p>
          <p class="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">
            Тени отмечают всплывающие слои.
          </p>
        </HoverCardContent>
      </HoverCard>.
    </p>
  );
}
