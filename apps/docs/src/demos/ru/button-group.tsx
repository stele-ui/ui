import { Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@stele-ui/ui";
import { Minus, Plus } from "lucide-solid";

export default function ButtonGroupDemo() {
  return (
    <div class="flex flex-wrap items-start gap-6">
      <ButtonGroup aria-label="Действия с документом">
        <Button variant="outline">Отмена</Button>
        <Button variant="outline">Черновик</Button>
        <Button variant="primary">Сохранить</Button>
      </ButtonGroup>

      {/* Плашка не кликабельна: ступень `muted` отличает её от соседних кнопок. */}
      <ButtonGroup aria-label="Масштаб">
        <Button variant="outline" size="icon-sm" aria-label="Уменьшить">
          <Minus />
        </Button>
        <ButtonGroupText>100 %</ButtonGroupText>
        <Button variant="outline" size="icon-sm" aria-label="Увеличить">
          <Plus />
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Файл">
        <Button variant="outline">Найти</Button>
        <ButtonGroupSeparator />
        <Button variant="outline">Фильтр</Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Порядок" orientation="vertical">
        <Button variant="outline">Вверх</Button>
        <Button variant="outline">Вниз</Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Страница" orientation="vertical">
        <Button variant="outline" size="sm">
          Первая
        </Button>
        <ButtonGroupText>2 из 12</ButtonGroupText>
        <Button variant="outline" size="sm">
          Последняя
        </Button>
      </ButtonGroup>
    </div>
  );
}
