import { Badge, DataTable, type DataTableColumn } from "@stele-ui/ui";

type Model = {
  id: string;
  name: string;
  votes: number;
  license: string;
  status: "stable" | "beta";
};

const DATA: Model[] = [
  { id: "1", name: "stele-ui", votes: 1204, license: "MIT", status: "stable" },
  { id: "2", name: "Color Studio", votes: 860, license: "Private", status: "stable" },
  { id: "3", name: "kobalte", votes: 742, license: "MIT", status: "stable" },
  { id: "4", name: "corvu", votes: 318, license: "MIT", status: "beta" },
  { id: "5", name: "solid-table", votes: 254, license: "MIT", status: "beta" },
  { id: "6", name: "embla", votes: 198, license: "MIT", status: "stable" },
];

const COLUMNS: DataTableColumn<Model>[] = [
  { accessorKey: "name", header: "Модель" },
  {
    accessorKey: "votes",
    header: "Голоса",
    cell: (info) => <span class="mono">{info.getValue() as number}</span>,
  },
  { accessorKey: "license", header: "Лицензия" },
  {
    accessorKey: "status",
    header: "Статус",
    cell: (info) =>
      info.getValue() === "stable" ? (
        <Badge variant="success">Стабильно</Badge>
      ) : (
        <Badge variant="warning">Бета</Badge>
      ),
  },
];

export default function DataTableDemo() {
  return (
    // В превью доки над таблицей нет шапки сайта: `top-header` внутри
    // прокручиваемой области накрывал бы первую строку. Прижимаем шапку к верху.
    <DataTable
      class="[&_th]:top-0"
      data={DATA}
      columns={COLUMNS}
      getRowId={(row) => row.id}
      getRowLabel={(row) => `модель ${row.name}`}
      selectable
      pageSize={3}
      caption="Агрегатор моделей: сортировка по клику, выбор строк и пагинация"
    />
  );
}
