import { createSignal } from "solid-js";
import { Pagination, Stack } from "@stele-ui/ui";

export default function PaginationDemo() {
  const [page, setPage] = createSignal(4);

  return (
    <Stack gap="md" align="center">
      <Pagination count={20} page={page()} onPageChange={setPage} siblingCount={1} />
      <p class="text-sm text-muted-foreground">
        Current page: <span class="mono text-foreground">{page()}</span> 20. Range
        Scratched with a pinch, on the current page - <span class="mono">aria-current="page"</span>.
      </p>
      <Pagination count={5} defaultPage={1} labels={{ navigation: "Component pages" }} />
    </Stack>
  );
}
