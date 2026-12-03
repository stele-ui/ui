import { Button, PageHeader, Stack } from "@stele-ui/ui";

export default function PageHeaderDemo() {
  return (
    <Stack gap="lg">
      <PageHeader
        title="Button"
        description="Six options, four sizes and one focus ring for the whole library."
        breadcrumbs={[
          { label: "Components", href: "/docs/components" },
          { label: "Forms", href: "/docs/components?group=forms" },
          { label: "Button" },
        ]}
        actions={
          <>
            <Button variant="ghost" size="sm">
              Source
            </Button>
            <Button variant="primary" size="sm">
              Copy
            </Button>
          </>
        }
      />

      {/* The long title is moved, not out, on a narrow one
          The screen of the hat is folded into the column. */}
      <PageHeader
        title="Subject and letter switch"
        description="The baby and the action are unnecessary, the hat will be assembled from what it’s given."
        breadcrumbs={[{ label: "Components", href: "/docs/components" }, { label: "ThemeProvider" }]}
        actions={
          <Button variant="ghost" size="sm">
            Discuss
          </Button>
        }
      />
    </Stack>
  );
}
