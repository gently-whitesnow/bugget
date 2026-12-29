import { Facet } from "@codemirror/state";
import { ViewPlugin, type EditorView } from "@codemirror/view";

/** Можно ли нажимать чекбоксы задач вне правки. */
export const tasksInteractive = Facet.define<boolean, boolean>({
  combine: (values) => values.some(Boolean),
});

const taskBox = ({ target }: Event): HTMLInputElement | null =>
  target instanceof HTMLInputElement && target.type === "checkbox"
    ? target
    : null;

/**
 * Слушаем саму область текста, а не `domEventHandlers`: события изнутри виджетов
 * CodeMirror обработчикам не отдаёт.
 */
export const toggleTaskOnClick = (
  onToggle: (view: EditorView, offset: number) => void
) =>
  ViewPlugin.fromClass(
    class {
      constructor(private readonly view: EditorView) {
        view.contentDOM.addEventListener("mousedown", this.handleMouseDown);
        view.contentDOM.addEventListener("change", this.handleChange);
      }

      destroy() {
        const { contentDOM } = this.view;
        contentDOM.removeEventListener("mousedown", this.handleMouseDown);
        contentDOM.removeEventListener("change", this.handleChange);
      }

      private readonly handleMouseDown = (event: MouseEvent) => {
        const box = taskBox(event);
        if (!box || box.disabled) return;
        // Иначе фокус ушёл бы в текст и открыл правку, а начатая правка прервалась бы.
        event.preventDefault();
        if (!this.view.hasFocus) box.focus();
      };

      private readonly handleChange = (event: Event) => {
        const box = taskBox(event);
        if (!box) return;
        // Галочку рисует текст: если отметку не приняли, она не должна остаться.
        box.checked = !box.checked;
        onToggle(this.view, this.view.posAtDOM(box));
      };
    }
  );
