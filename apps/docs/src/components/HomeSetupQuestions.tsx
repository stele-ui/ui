import { For } from "solid-js";
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
  Card,
  buttonVariants,
  cn,
} from "@stele-ui/ui";

type SetupQuestion = {
  title: string;
  text: string;
  href: string;
  label: string;
};

const guideLinkClass = cn(
  buttonVariants({ variant: "link" }),
  "mt-2 h-auto min-h-control-md max-w-full justify-start px-0 whitespace-normal text-start",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
);

export function HomeSetupQuestions(props: { items: SetupQuestion[] }) {
  const firstQuestion = props.items[0];

  return (
    <Card variant="bordered" class="min-w-0 px-4 sm:px-6">
      <Accordion collapsible defaultValue={firstQuestion ? [firstQuestion.href] : []}>
        <For each={props.items}>
          {(question) => (
            <AccordionItem value={question.href}>
              <AccordionHeader>
                <AccordionTrigger class="min-h-control-lg min-w-0 rounded-xs text-base">
                  <span class="min-w-0 wrap-break-word">{question.title}</span>
                </AccordionTrigger>
              </AccordionHeader>
              <AccordionContent>
                <p class="max-w-[65ch] leading-relaxed">{question.text}</p>
                <a href={question.href} class={guideLinkClass}>
                  {question.label}
                </a>
              </AccordionContent>
            </AccordionItem>
          )}
        </For>
      </Accordion>
    </Card>
  );
}
