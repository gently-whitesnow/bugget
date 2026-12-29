import { syntaxTree } from "@codemirror/language";
import type { EditorState } from "@codemirror/state";
import {
  Decoration,
  ViewPlugin,
  WidgetType,
  type DecorationSet,
  type EditorView,
  type ViewUpdate,
} from "@codemirror/view";
import { tasksInteractive } from "./toggleTaskOnClick";

/** Маркеры списка сюда не входят: без них строка теряет смысл. */
const markerNodes = new Set([
  "HeaderMark",
  "EmphasisMark",
  "StrikethroughMark",
  "CodeMark",
  "QuoteMark",
  "LinkMark",
  "URL",
]);

const lineClasses: Record<string, string> = {
  ATXHeading1: "cm-md-heading",
  ATXHeading2: "cm-md-heading",
  ATXHeading3: "cm-md-heading",
  ATXHeading4: "cm-md-heading",
  ATXHeading5: "cm-md-heading",
  ATXHeading6: "cm-md-heading",
  Blockquote: "cm-md-quote",
};

type SyntaxNode = ReturnType<typeof syntaxTree>["topNode"];

class CheckboxWidget extends WidgetType {
  constructor(
    private readonly checked: boolean,
    private readonly label: string,
    private readonly interactive: boolean
  ) {
    super();
  }

  eq(other: CheckboxWidget) {
    return (
      other.checked === this.checked &&
      other.label === this.label &&
      other.interactive === this.interactive
    );
  }

  toDOM() {
    const box = document.createElement("input");
    box.type = "checkbox";
    this.updateDOM(box);
    return box;
  }

  // Элемент переиспользуем: на новом фокус после переключения терялся бы.
  updateDOM(dom: HTMLElement) {
    const box = dom as HTMLInputElement;
    box.checked = this.checked;
    box.disabled = !this.interactive;
    box.setAttribute("aria-label", this.label);
    box.className = `checkbox checkbox-xs align-text-bottom ${
      this.interactive ? "checkbox-inline" : "checkbox-readonly"
    }`;
    return true;
  }
}

/** Подпись чекбокса — текст пункта без служебных символов разметки. */
const taskLabel = (state: EditorState, marker: SyntaxNode): string => {
  const task = marker.parent;
  if (!task) return "";
  let label = "";
  let position = marker.to;
  task.cursor().iterate((node) => {
    if (!markerNodes.has(node.name) || node.from < position) return;
    label += state.doc.sliceString(position, node.from);
    position = node.to;
  });
  label += state.doc.sliceString(position, task.to);
  return label.replace(/\s+/g, " ").trim() || "Пункт задачи";
};

const hidden = Decoration.replace({});
const taskLine = Decoration.line({ class: "cm-md-task" });

/** Адрес кладём в атрибут: клик ловится по самому элементу, без пересчёта координат. */
const linkMark = (url: string) =>
  Decoration.mark({ class: "cm-md-link", attributes: { "data-md-url": url } });

const build = (view: EditorView): DecorationSet => {
  const ranges: { from: number; to: number; value: Decoration }[] = [];
  const builder = {
    add: (from: number, to: number, value: Decoration) =>
      ranges.push({ from, to, value }),
  };
  // В правке отметка — часть черновика, поэтому доступна и там, где сохранять ещё нечего.
  const interactive = view.hasFocus || view.state.facet(tasksInteractive);
  // Строка с курсором показывает исходник: иначе правку не навести вслепую.
  const openLines = view.hasFocus
    ? new Set(
        view.state.selection.ranges.map(
          (range) => view.state.doc.lineAt(range.head).number
        )
      )
    : new Set<number>();

  for (const { from, to } of view.visibleRanges) {
    syntaxTree(view.state).iterate({
      from,
      to,
      enter: (node) => {
        const lineClass = lineClasses[node.name];
        if (lineClass) {
          // Цитата занимает несколько строк, и полоска нужна каждой: класс вешается
          // на все строки узла, а не только на ту, где он начался.
          for (
            let position = node.from;
            position <= node.to;
            position = view.state.doc.lineAt(position).to + 1
          ) {
            const line = view.state.doc.lineAt(position);
            builder.add(
              line.from,
              line.from,
              Decoration.line({ class: lineClass })
            );
          }
          return;
        }

        if (node.name === "Link") {
          const target = node.node.getChild("URL");
          const url = target
            ? view.state.doc.sliceString(target.from, target.to)
            : null;
          if (url) builder.add(node.from, node.to, linkMark(url));
          return;
        }

        // Адрес внутри [текста](url) прячется ниже как служебный символ.
        if (node.name === "URL" && node.node.parent?.name !== "Link") {
          const url = view.state.doc.sliceString(node.from, node.to);
          builder.add(node.from, node.to, linkMark(url));
          return;
        }

        if (node.name === "TaskMarker") {
          const mark = view.state.doc.sliceString(node.from, node.to);
          const line = view.state.doc.lineAt(node.from);
          builder.add(line.from, line.from, taskLine);
          builder.add(
            node.from,
            node.to,
            Decoration.replace({
              widget: new CheckboxWidget(
                mark.toLowerCase().includes("x"),
                taskLabel(view.state, node.node),
                interactive
              ),
            })
          );
          return;
        }

        if (!markerNodes.has(node.name) || node.from === node.to) return;
        if (openLines.has(view.state.doc.lineAt(node.from).number)) return;
        builder.add(node.from, node.to, hidden);
      },
    });
  }

  // Диапазоны перекрываются, поэтому сортирует набор, а не строитель.
  return Decoration.set(
    ranges.map(({ from, to, value }) => value.range(from, to)),
    true
  );
};

/** Live preview: разметка читается как текст, а исходник открывается там, где правят. */
export const markdownDecorations = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = build(view);
    }

    update(update: ViewUpdate) {
      if (
        update.docChanged ||
        update.selectionSet ||
        update.viewportChanged ||
        update.focusChanged ||
        update.startState.facet(tasksInteractive) !==
          update.state.facet(tasksInteractive)
      ) {
        this.decorations = build(update.view);
      }
    }
  },
  { decorations: (plugin) => plugin.decorations }
);
