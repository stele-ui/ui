import { createSignal } from "solid-js";
import { Pagination, Stack } from "@stele-ui/ui";

export default function PaginationDemo(props: { onPageChange?: (page: number) => void } = {}) {
  const [page, setPage] = createSignal(4);
  const changePage = (nextPage: number) => {
    setPage(nextPage);
    props.onPageChange?.(nextPage);
  };

  return (
    <Stack gap="md" align="center">
      <Pagination count={20} page={page()} onPageChange={changePage} siblingCount={1} />
      <p class="text-sm text-muted-foreground">
        Текущая страница: <span class="mono text-foreground">{page()}</span> из 20. Диапазон
        усечён многоточием, у текущей страницы — <span class="mono">aria-current="page"</span>.
      </p>
      <Pagination
        count={5}
        defaultPage={1}
        onPageChange={props.onPageChange}
        labels={{ navigation: "Страницы компонентов" }}
      />
    </Stack>
  );
}
