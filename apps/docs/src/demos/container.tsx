import { Container, Stack } from "@stele-ui/ui";

/* The field of the container (10px on the sides) is only visible when there is a container inside
   The frame of the container and the stove inside it are separated exactly by padding. */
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
        text="Column for text: Articles, forms, descriptions of components."
      />
      <ContainerSample
        label="default · 1440px"
        text="Standard width of the page with hat, sections and basement."
      />
      <ContainerSample
        size="wide"
        label="wide · 100%"
        text="Dashboards and tables: The container takes over the whole width of the window."
      />
    </Stack>
  );
}
