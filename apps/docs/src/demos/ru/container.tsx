import { Container, Stack } from "@stele-ui/ui";

/* Поля контейнера (10px по бокам) видно только тогда, когда внутри есть своя
   подложка: рамка контейнера и плита внутри неё расходятся ровно на padding. */
function ContainerSample(props: { size?: "narrow" | "default" | "wide"; label: string; text: string }) {
  return (
    <Container size={props.size} class="rounded-md border border-border bg-card">
      <div class="rounded-xs bg-surface px-3 py-2.5">
        <p class="label-mono">{props.label}</p>
        <p class="mt-1 text-sm text-muted-foreground">{props.text}</p>
      </div>
    </Container>
  );
}

export default function ContainerDemo() {
  return (
    <Stack gap="lg">
      <ContainerSample
        size="narrow"
        label="narrow · 768px"
        text="Колонка для текста: статьи, формы, описания компонентов."
      />
      <ContainerSample
        label="default · 1440px"
        text="Стандартная ширина страницы с шапкой, секциями и подвалом."
      />
      <ContainerSample
        size="wide"
        label="wide · 100%"
        text="Дашборды и таблицы: контейнер занимает всю ширину окна."
      />
    </Stack>
  );
}
