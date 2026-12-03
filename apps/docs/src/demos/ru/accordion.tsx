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
          <AccordionTrigger>Доступность</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>
          <div>
            Кнопка заголовка сообщает, открыт ли раздел, через{" "}
            <span class="mono">aria-expanded</span>. Клавиша Tab переводит фокус,
            а Enter или пробел раскрывают или сворачивают раздел.
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="motion">
        <AccordionHeader>
          <AccordionTrigger>Анимация</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>
          <div>
            Панели плавно раскрываются и сворачиваются за 200 мс. При{" "}
            <span class="mono">prefers-reduced-motion: reduce</span> высота меняется сразу,
            а содержимое плавно проявляется.
          </div>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="tokens">
        <AccordionHeader>
          <AccordionTrigger>Разделители</AccordionTrigger>
        </AccordionHeader>
        <AccordionContent>
          <div>
            Тонкие линии отделяют разделы друг от друга. Их цвет задаёт{" "}
            <span class="mono">--border</span>, поэтому он меняется вместе с темой.
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
