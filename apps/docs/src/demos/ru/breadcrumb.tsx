import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Stack,
} from "@stele-ui/ui";

export default function BreadcrumbDemo() {
  const base = typeof window === "undefined"
    ? ""
    : window.location.pathname.match(/^(.*?)\/components\/breadcrumb\/?$/)?.[1] ?? "";

  return (
    <Stack gap="lg">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href={`${base}/`}>Главная</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={`${base}/docs/components`}>Компоненты</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={`${base}/docs/components?group=navigation`}>Навигация</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Хлебные крошки</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Узкий контейнер: цепочка переносится, длинное слово рвётся по буквам
          и не выталкивает крошки за рамку. */}
      <div class="max-w-[320px] rounded-md border border-border p-3">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href={`${base}/`}>Главная</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href={`${base}/components/breadcrumb`}>
                breadcrumb-with-a-very-long-name
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Текущая страница с длинным названием</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div class="max-w-[320px] rounded-md border border-border p-3">
        <Breadcrumb aria-label="Путь к компоненту в одну строку">
          <BreadcrumbList variant="scroll">
            <BreadcrumbItem>
              <BreadcrumbLink href={`${base}/`}>Главная</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href={`${base}/docs/components`}>Компоненты</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href={`${base}/docs/components?group=navigation`}>Навигация</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Хлебные крошки с прокруткой</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </Stack>
  );
}
