import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
} from "@stele-ui/ui";

export default function AccordionDemo() {
  return (
    <Accordion defaultValue={["a11y"]} collapsible class="max-w-[640px]">
      <AccordionItem value="a11y">
        <AccordionHeader>
          <AccordionTrigger>Accessibility</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>
          <div>
            Trigger gets <span class="mono">aria-expanded</span> and
            <span class="mono"> aria-controls</span>, the contents of--{" "}
            <span class="mono">role="region"</span>. Shooters are walking in sections, Home and End
            They jump to the edges.
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="motion">
        <AccordionHeader>
          <AccordionTrigger>Animation</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>
          <div>
            The panels are opened and folded in 200 ms{" "}
            <span class="mono">prefers-reduced-motion: reduce</span> The height changes at once,
            and the contents are smooth.
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="tokens">
        <AccordionHeader>
          <AccordionTrigger>Tokens</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>
          <div>
            The Divisionrs are hailine 1px on <span class="mono">--border</span>No shadows
            And coloured accents: the hierarchy is held by the grey steps.
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
