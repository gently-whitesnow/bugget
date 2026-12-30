---
version: alpha
name: bugget-design-system
description: "Двухтемная продуктовая дизайн-система bugget/frontend: Tailwind CSS v4 + DaisyUI v5, светлая тема по умолчанию и тёмная по prefers-color-scheme. Бренд-цвет — изумруд одного оттенка в обеих темах: #009966 в светлой, светлее #1dba84 в тёмной; вся остальная палитра переопределяется потемново. Плотный рабочий интерфейс баг-трекера, а не маркетинговая страница: узкая шкала радиусов (4–14px), границы вместо теней, отсутствие градиентов, шрифт Verdana. Ключевая идиома контролов — «прозрачный в покое, фон только на hover/focus»: селекты и автосаджесты не рисуют рамку, пока их не тронули. Иерархия строится ступенью поверхности base-100 → base-200 → base-300 и границами base-300 / base-content с альфой. Раскладка — не брейкпойнты вьюпорта, а container queries по контейнерам app-layout и app-header."

colors:
  # ── Роли светлой темы (default: true). Это имена, которыми оперируют компоненты.
  # ── В тёмной теме каждая роль разрешается в свой dark-* близнец ниже.
  base-100: "#ffffff"
  base-200: "#f7f9fa"
  base-300: "#eef2f6"
  base-content: "#0d1529"
  primary: "#009966"
  primary-content: "#ffffff"
  secondary: "#8fa0b8"
  secondary-content: "#010515"
  accent: "#71d1fe"
  accent-content: "#042e49"
  neutral: "#0d1529"
  neutral-content: "#f7f9fa"
  info: "#00bafe"
  info-content: "#042e49"
  success: "#00a43b"
  success-content: "#effcf3"
  warning: "#ffdc3b"
  warning-content: "#342305"
  error: "#ea003e"
  error-content: "#ffffff"

  # ── Роли тёмной темы (prefersdark: true).
  dark-base-100: "#1d232a"
  dark-base-200: "#191e24"
  dark-base-300: "#15191e"
  dark-base-content: "#ecf9ff"
  dark-primary: "#1dba84"
  dark-primary-content: "#0d1529"
  dark-secondary: "#f43098"
  dark-secondary-content: "#f9e4f0"
  dark-accent: "#00d3bb"
  dark-accent-content: "#084d49"
  dark-neutral: "#09090b"
  dark-neutral-content: "#e4e4e7"
  dark-info: "#00bafe"
  dark-info-content: "#042e49"
  dark-success: "#00d390"
  dark-success-content: "#004c39"
  dark-warning: "#f0d03c"
  dark-warning-content: "#261700"
  dark-error: "#ff627d"
  dark-error-content: "#4d0218"

typography:
  display:
    fontFamily: Verdana
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.11
    letterSpacing: 0
  h1:
    fontFamily: Verdana
    fontSize: 30px
    fontWeight: 600
    lineHeight: 1.20
    letterSpacing: 0
  h2:
    fontFamily: Verdana
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: 0
  h3:
    fontFamily: Verdana
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.40
    letterSpacing: 0
  title:
    fontFamily: Verdana
    fontSize: 18px
    fontWeight: 500
    lineHeight: 1.56
    letterSpacing: 0
  body:
    fontFamily: Verdana
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.50
    letterSpacing: 0
  body-sm:
    fontFamily: Verdana
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: 0
  field-label:
    fontFamily: Verdana
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.54
    letterSpacing: 0
  caption:
    fontFamily: Verdana
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: 0
  button:
    fontFamily: Verdana
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.20
    letterSpacing: 0
  button-sm:
    fontFamily: Verdana
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.20
    letterSpacing: -0.12px
  eyebrow:
    fontFamily: Verdana
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.33
    letterSpacing: 0.4px
  badge:
    fontFamily: Verdana
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0

rounded:
  sm: 4px
  md: 6px
  field: 4px
  box: 8px
  lg: 8px
  xl: 12px
  popup: 14px
  xxl: 16px
  selector: 32px
  full: 9999px

spacing:
  xxs: 4px
  xs: 6px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
  section: 24px
  page-padding-inline: clamp(16px, 3cqi, 24px)
  page-padding-block: clamp(16px, 3cqi, 32px)
  header-height: 64px
  content-max: 1144px
  content-narrow-max: 800px

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-content}"
    typography: "{typography.button}"
    rounded: "{rounded.field}"
    padding: 0 12px
    height: 35px
  button-neutral:
    backgroundColor: color-mix(in oklab, {colors.base-100} 97%, {colors.base-content})
    textColor: "{colors.base-content}"
    typography: "{typography.button}"
    rounded: "{rounded.field}"
    padding: 0 12px
    height: 35px
  button-ghost:
    backgroundColor: transparent
    textColor: "{colors.base-content}"
    typography: "{typography.button}"
    rounded: "{rounded.field}"
    padding: 0 12px
    height: 35px
  button-ghost-hover:
    backgroundColor: color-mix(in oklab, {colors.base-content} 8%, transparent)
    textColor: "{colors.base-content}"
    typography: "{typography.button}"
    rounded: "{rounded.field}"
    padding: 0 12px
    height: 35px
  button-error:
    backgroundColor: "{colors.error}"
    textColor: "{colors.error-content}"
    typography: "{typography.button}"
    rounded: "{rounded.field}"
    padding: 0 12px
    height: 35px
  text-input:
    backgroundColor: "{colors.base-100}"
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.field}"
    padding: 0 12px
    height: 42px
  text-input-focused:
    backgroundColor: "{colors.base-100}"
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.field}"
    height: 42px
  field-label:
    backgroundColor: transparent
    textColor: color-mix(in oklab, {colors.base-content} 72%, transparent)
    typography: "{typography.field-label}"
  select-trigger:
    backgroundColor: transparent
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.box}"
    padding: 6px 6px
  select-trigger-hover:
    backgroundColor: color-mix(in oklab, {colors.base-200} 70%, transparent)
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.box}"
    padding: 6px 6px
  select-trigger-focused:
    backgroundColor: transparent
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.box}"
    padding: 6px 6px
  select-trigger-compact:
    backgroundColor: transparent
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.box}"
    padding: 2px 4px
  select-menu:
    backgroundColor: "{colors.base-100}"
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.popup}"
    padding: 6px
  select-menu-item:
    backgroundColor: transparent
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.box}"
    padding: 8px 16px
  select-menu-item-selected:
    backgroundColor: "{colors.base-200}"
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.box}"
    padding: 8px 16px
  select-placeholder:
    backgroundColor: transparent
    textColor: color-mix(in oklab, {colors.base-content} 50%, transparent)
    typography: "{typography.body-sm}"
  app-header:
    backgroundColor: "{colors.base-200}"
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    padding: 0 16px
    height: 64px
  sidebar-container:
    backgroundColor: "{colors.base-100}"
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: 32px 24px
  section-header-chip:
    backgroundColor: "{colors.base-200}"
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 8px
  section-header-chip-hover:
    backgroundColor: "{colors.base-300}"
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 8px
  card:
    backgroundColor: "{colors.base-100}"
    textColor: "{colors.base-content}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: 16px
  callout-error:
    backgroundColor: color-mix(in oklab, {colors.error} 10%, transparent)
    textColor: "{colors.error}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 12px
  callout-info:
    backgroundColor: color-mix(in oklab, {colors.info} 15%, transparent)
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 12px
  badge:
    backgroundColor: transparent
    textColor: "{colors.base-content}"
    typography: "{typography.badge}"
    rounded: "{rounded.md}"
    padding: 0 6px
    height: 20px
  badge-token:
    backgroundColor: transparent
    textColor: "{colors.base-content}"
    typography: "{typography.badge}"
    rounded: "{rounded.md}"
    padding: 0 2px 0 8px
    height: 24px
  badge-count:
    backgroundColor: transparent
    textColor: "{colors.base-content}"
    typography: "{typography.badge}"
    rounded: "{rounded.full}"
    padding: 0 6px
    height: 20px
  checkbox:
    backgroundColor: transparent
    rounded: "{rounded.sm}"
    size: 14px
  checkbox-checked:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-content}"
    rounded: "{rounded.sm}"
    size: 14px
  avatar:
    backgroundColor: "{colors.base-200}"
    rounded: "{rounded.full}"
    size: 32px
  tooltip:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.neutral-content}"
    typography: "{typography.caption}"
    rounded: "{rounded.md}"
    padding: 4px 8px
  system-status:
    backgroundColor: "{colors.base-100}"
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.popup}"
    padding: 6px 12px 6px 10px
  toast:
    backgroundColor: "{colors.base-100}"
    textColor: "{colors.base-content}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.popup}"
    padding: 12px
    width: 360px
---

## Overview

`bugget/frontend` — интерфейс баг-трекера, а не лендинг. Система оптимизирована под плотный
рабочий экран: репорт с двумя сайдбарами, лента багов, комментарии, фильтры. Отсюда все
решения ниже.

### Откуда формат

Структура файла — не наша выдумка: это открытая спецификация
[DESIGN.md](https://stitch.withgoogle.com/docs/design-md/specification). Формат придумали
в Google Labs для своего инструмента Stitch, а потом открыли; мы **сам Stitch не
используем и зависимости от него не имеем** — нам нужен только формат.

Смысл чужого формата в том, что его понимают чужие инструменты. Практически это уже даёт
две вещи: файл проверяется линтером (`npx @google/design.md lint DESIGN.md`), и любой
агент, знающий формат, находит в нём нужные разделы без объяснений. Ради второго
заголовки разделов оставлены на английском — это канонические имена спецификации. Проза —
русская, как и вся остальная документация репозитория.

Спецификация рассчитана на одну тему и на маркетинговый сайт, а у нас две темы и
продуктовое приложение. Где пришлось от неё отступить — перечислено в Known Gaps.

Технически система — **Tailwind CSS v4 + DaisyUI v5** с двумя кастомными темами. Светлая
объявлена `default: true`, тёмная — `prefersdark: true`, то есть переключение идёт по
системной настройке пользователя, ручного тумблера тем в продукте нет. Источник значений —
[`src/shared/styles/tailwind.css`](src/shared/styles/tailwind.css) (темы, override примитивов
DaisyUI) и [`src/app/global.css`](src/app/global.css) (reset, шрифт, раскладка).

Порядок подключения важен и легко ломается: `global.css` импортируется первым — из
[`src/app/main.tsx`](src/app/main.tsx), а `tailwind.css` — позже, из
[`src/app/App.tsx`](src/app/App.tsx). Значит reset, шрифт и токены раскладки применяются
до утилит Tailwind и классов DaisyUI, и последние их перебивают. Импорт из другого места
меняет каскад.

Палитра задана в **oklch**; hex в front matter — это её пересчёт для машин, которые не
читают oklch. При правках всегда правится oklch в `tailwind.css`, hex здесь — производная.

Бренд-цвет — изумруд `{colors.primary}`: #009966 в светлой теме, `{colors.dark-primary}`
#1dba84 в тёмной. **Оттенок и насыщенность одни и те же**, меняется только светлота. Он
держит идентичность, пока вокруг него переворачивается вся остальная палитра. В тёмной
теме бренд светлее, потому что средний изумруд там не читается ни с белой, ни с тёмной
подписью (см. Components → Кнопки).

Иерархия строится не тенями, а **ступенью поверхности**: `{colors.base-100}` →
`{colors.base-200}` → `{colors.base-300}` плюс границы `{colors.base-300}` и
`{colors.base-content}` с альфой 15–30%. Теней в системе три штуки, и все — на всплывающих
слоях.

Главная поведенческая идиома — **«прозрачный в покое»**. Селекты, автосаджесты и
инлайн-контролы не рисуют ни рамки, ни фона, пока на них не навели курсор или не поставили
фокус. Экран репорта плотно набит контролами; если каждый обвести полем ввода, интерфейс
превратится в решётку. Фон появляется только на `hover` / `focus-within` — и он же служит
единственным индикатором интерактивности.

Раскладка — **container queries**, а не брейкпойнты вьюпорта. Контейнеры `app-layout` и
`app-header` объявлены явно, сайдбары и действия хедера реагируют на ширину своего
контейнера. Это нужно потому, что одна и та же страница живёт и на широком мониторе с двумя
сайдбарами, и внутри узкой колонки.

**Ключевые характеристики:**

- Двухтемная система со сквозным брендовым оттенком (`{colors.primary}` #009966 / #1dba84).
- Плотный продуктовый ритм: доминирующий отступ — `{spacing.sm}` 8px, не 24px.
- Узкая шкала радиусов: 4 → 6 → 8 → 12 → 14px. Больше 16px не используется нигде.
- Границы вместо теней. Тень только у popup-слоёв и хедера.
- Шрифт — системный стек с Verdana во главе. Своей типографики у продукта нет.
- Контролы прозрачны в покое; фон — сигнал взаимодействия.
- `1.5` — базовый ритм внутреннего паддинга компактных контролов (`p-1.5` = 6px).
- Никаких градиентов, никакого glassmorphism, никаких декоративных заливок. Единственное
  исключение — полупрозрачный фон тултипа (см. Components → Тултипы).

## Colors

> Источник: [`src/shared/styles/tailwind.css`](src/shared/styles/tailwind.css), блоки
> `@plugin "daisyui/theme"`. Имена ролей совпадают с CSS-переменными DaisyUI
> (`--color-primary` и т.д.), поэтому `{colors.primary}` читается напрямую как
> `bg-primary` / `text-primary` в разметке.

### Поверхности

- **Base 100** (`{colors.base-100}` #ffffff → `{colors.dark-base-100}` #1d232a): фон страницы
  и фон карточек. В светлой теме — чистый белый; в тёмной — тёплый графит, **не** чёрный.
- **Base 200** (`{colors.base-200}` #f7f9fa → `{colors.dark-base-200}` #191e24): ступень
  выше — хедер, чипы, hover-фон контролов, выбранная опция меню.
- **Base 300** (`{colors.base-300}` #eef2f6 → `{colors.dark-base-300}` #15191e): третья
  ступень и основной цвет границ (`border-base-300` — 45 употреблений, самый частый бордер).
- **Base Content** (`{colors.base-content}` #0d1529 → `{colors.dark-base-content}` #ecf9ff):
  весь текст. Градации задаются альфой, а не отдельными токенами (см. ниже).

Заметь инверсию: в светлой теме ступени идут **вниз** по светлоте (100 → 300 темнеют),
в тёмной — тоже вниз (100 → 300 темнеют). То есть `base-300` всегда контрастнее фона в
обе стороны, и `border-base-300` работает без развилок по теме.

### Текст и его градации

Отдельных токенов «secondary text» нет — используется `{colors.base-content}` с альфой.
Фактически закрепившаяся шкала:

| Утилита                | Роль                                            |
| ---------------------- | ----------------------------------------------- |
| `text-base-content`    | Основной текст, заголовки                       |
| `text-base-content/80` | Слегка приглушённый текст внутри плотных блоков |
| `text-base-content/70` | Вторичный текст, подписи к полям                |
| `text-base-content/60` | Метаданные: авторы, даты, счётчики              |
| `text-base-content/50` | Плейсхолдеры, неактивные подсказки              |
| `text-base-content/40` | Иконки-заглушки, disabled                       |

`.field-label` и `.label-text` зашиты в `@layer components` на 72% — это отдельная точка,
не совпадающая ни с 70, ни с 80.

### Бренд и акцент

- **Primary** (`{colors.primary}` #009966 → `{colors.dark-primary}` #1dba84): бренд. Основные CTA,
  активные состояния, кольцо фокуса (`ring-primary/25`).
- **Secondary** (`{colors.secondary}` #8fa0b8 → `{colors.dark-secondary}` #f43098): в светлой
  теме это нейтральный серо-синий, в тёмной — насыщенная маджента. Роли расходятся; сейчас
  в кнопках secondary больше не используется — «Отменить» стала нейтральной.
- **Accent** (`{colors.accent}` #71d1fe → `{colors.dark-accent}` #00d3bb): практически не
  используется (1 употребление `bg-accent`, 1 — `text-accent`). Держится в теме про запас.

### Семантика

- **Info** (`{colors.info}` #00bafe, идентичен в тёмной теме): информационные блоки,
  подсветка, статусы. В кнопках продукта не используется: «Сохранить» — `btn-primary`.
- **Success** (`{colors.success}` #00a43b → `{colors.dark-success}` #00d390): успешные статусы.
- **Warning** (`{colors.warning}` #ffdc3b → `{colors.dark-warning}` #f0d03c): предупреждения,
  «ожидает проверки».
- **Error** (`{colors.error}` #ea003e → `{colors.dark-error}` #ff627d): ошибки, деструктивные
  действия, невалидные поля.

Семантические цвета в продукте почти всегда идут **с альфой на фоне и в полную силу на
тексте**: `bg-error/10` + `text-error` + `border-error/30`. Плашки семантики на сплошной
заливке — редкость и требуют осознанного решения. Бейджи — исключение в другую сторону:
у них нет заливки, а семантику несёт точка (см. Components → Бейджи).

## Typography

### Семейство

```css
font-family: Verdana, "Dejavu Sans", Geneva, Tahoma, sans-serif;
```

Собственного шрифта у продукта нет, веб-шрифты не подключаются. Verdana выбран за широкие
знаки и высокую читаемость на плотном экране; `Dejavu Sans` — Linux-эквивалент,
`Geneva` / `Tahoma` — исторические фолбэки.

Практическое следствие: **Verdana шире почти всех гротесков**. Строка на 14px занимает
заметно больше места, чем в Inter или системном стеке. Не переносить сюда межбуквенные
интервалы и размеры из макетов, свёрстанных под Inter, — поедет.

Моноширинного токена в системе нет; код и `id` рендерятся тем же стеком.

### Иерархия

Шкала — дефолтная тайлвиндовская, свою не заводили. Ниже — то, что реально используется,
с частотой употребления.

| Токен                      | Утилита                 | Размер | Вес | Интерлиньяж | Употребление                        |
| -------------------------- | ----------------------- | ------ | --- | ----------- | ----------------------------------- |
| `{typography.display}`     | `text-4xl`              | 36px   | 700 | 1.11        | 1 место — экран входа               |
| `{typography.h1}`          | `text-3xl`              | 30px   | 600 | 1.20        | Заголовки страниц (4)               |
| `{typography.h2}`          | `text-2xl`              | 24px   | 600 | 1.33        | Заголовки секций (12)               |
| `{typography.h3}`          | `text-xl`               | 20px   | 600 | 1.40        | Редко (1)                           |
| `{typography.title}`       | `text-lg`               | 18px   | 500 | 1.56        | Заголовки карточек (15)             |
| `{typography.body}`        | `text-base`             | 16px   | 400 | 1.50        | Основной текст (212)                |
| `{typography.body-sm}`     | `text-sm`               | 14px   | 400 | 1.43        | Контролы, меню, плотные блоки (109) |
| `{typography.field-label}` | `.field-label`          | 13px   | 400 | 1.54        | Подписи к полям формы               |
| `{typography.caption}`     | `text-xs`               | 12px   | 400 | 1.33        | Метаданные, счётчики (75)           |
| `{typography.button}`      | `btn`                   | 13px   | 400 | 1.20        | Кнопки обычного размера             |
| `{typography.button-sm}`   | `btn-sm`                | 12px   | 400 | 1.20        | Кнопки в плотных местах (39)        |
| `{typography.eyebrow}`     | `text-xs tracking-wide` | 12px   | 500 | 1.33        | Надзаголовки секций (13)            |
| `{typography.badge}`       | `.badge`                | 12px   | 500 | 1           | Бейджи, метки, счётчики             |

### Принципы

- **Три размера несут 95% интерфейса**: `{typography.body}` 16px, `{typography.body-sm}` 14px,
  `{typography.caption}` 12px. Всё остальное — акценты.
- **14px — размер контролов.** Плейсхолдеры, значения селектов, строки меню, подписи —
  все `text-sm`. Плейсхолдер не должен быть мельче поля.
- **Веса ограничены четырьмя**: 400 (текст), 500 `font-medium` (акцент в тексте, метки),
  600 `font-semibold` (заголовки), 700 `font-bold` (только display).
- **Межбуквенный интервал не трогаем.** Единственное исключение — `tracking-wide` на
  надзаголовках-эйбрау; отрицательного трекинга в системе нет вообще.
- **`.field-label` — не `<label>` в вакууме, а класс.** Он задаёт 13px/72% и объявлен в
  `@layer components`, поэтому переопределяется утилитами без `!important`.

## Layout

### Шкала отступов

База — 4px (Tailwind). Реально используемый набор, по убыванию частоты:

| Токен           | Значение | Утилита            | Где                                             |
| --------------- | -------- | ------------------ | ----------------------------------------------- |
| `{spacing.sm}`  | 8px      | `gap-2`, `p-2`     | Доминирующий шаг: иконка↔текст, строки списков |
| `{spacing.xxs}` | 4px      | `gap-1`, `p-1`     | Внутри чипов, между иконкой и счётчиком         |
| `{spacing.md}`  | 12px     | `gap-3`, `px-3`    | Между группами контролов                        |
| `{spacing.lg}`  | 16px     | `gap-4`, `p-4`     | Паддинг карточек, зазор блоков                  |
| `{spacing.xs}`  | 6px      | `p-1.5`, `gap-1.5` | **Ритм компактных контролов**                   |
| `{spacing.xl}`  | 24px     | `px-6`, `gap-6`    | Внутренний паддинг сайдбара                     |
| `{spacing.xxl}` | 32px     | `py-8`             | Вертикальный паддинг сайдбара                   |

Отдельно про `{spacing.xs}` 6px: `p-1.5` — это **осознанный ритм триггеров селектов и
автосаджестов**, а не случайное значение. Он делает контрол визуально «тесным по контенту»,
что и требуется для прозрачных в покое элементов. Не заменять на `p-1` или `p-2` без причины.

### Токены раскладки

```css
:root {
  --layout-content-max: 71.5rem; /* 1144px */
  --layout-content-narrow-max: 50rem; /* 800px */
  --layout-page-padding-block: clamp(1rem, 3cqi, 2rem);
  --layout-page-padding-inline: clamp(1rem, 3cqi, 1.5rem);
  --layout-section-gap: 1.5rem; /* 24px */
}
```

Высота хедера — `4rem` (64px), вынесена в `src/shared/config/const.ts` как `headerHeight`,
потому что от неё считается высота липких сайдбаров.

### Оболочка страницы

Все роутовые страницы живут внутри общей оболочки `.app-main`. Она уже задаёт
внешний паддинг страницы, максимальную ширину и `gap: 1rem` между секциями.

- **Не добавляй `px-*` / `py-*` / `p-*` на корневой обёртке страницы** — получишь двойной
  паддинг. Оболочка это уже сделала.
- Для узких центрированных страниц (формы настроек) — `.layout-content-narrow`, 800px.

### Сетка приложения

Одна грид-раскладка уровня приложения с именованными областями `main` / `left` / `right`.
Контейнер `app-layout` объявлен на `.app-layout-scroll`. Прокручивается он, а не корень,
и место под полосу прокрутки занято всегда (`scrollbar-gutter: stable`): страница не меняет
ширину, когда дорастает до прокрутки.

Репорт появляется целиком: страница и сайдбар ждут и данные, и код разметки. Код после ответа
ждём не дольше 1,5 секунды, дальше поля показывают заглушку и подгружают его сами. Репорт,
созданный на этой странице, остаётся на экране без индикатора.

Под то, что появится после сохранения, место занято заранее: у нового бага это строка
«Создан…», статус (32px) и ряд со скрепкой (24px).

```css
.app-layout-scroll {
  container: app-layout / inline-size;
}

.app-layout-grid {
  display: grid;
  grid-template-areas: "main" "left" "right";
  grid-template-columns: minmax(0, 1fr);
}
```

Порядок областей по умолчанию — **сначала main**: на узком контейнере контент важнее
сайдбаров, и сайдбары уходят под него. Раскладка в строку включается на 54rem (один сайдбар)
и 74rem (оба), ширина сайдбара — `clamp(15rem, 20–24cqi, 18.75rem)`.

Сложенные сайдбары обязаны занимать всю доступную ширину, включая внутренний липкий слой
(`.sidebar-container`, `.sidebar-container-inner` → `width: 100%`).

### Утилиты адаптивной раскладки

Вместо ручных брейкпойнтов в `global.css` лежат четыре готовых примитива:
`.responsive-inline` (flex-wrap с настраиваемым минимумом элемента),
`.responsive-fill` (растущая колонка), `.responsive-sidebar` (сжимающаяся колонка),
`.responsive-card-grid` (`auto-fit` / `minmax`, карточка от 18rem). Каждый параметризуется
CSS-переменной — сначала ищи подходящий, потом пиши свой медиазапрос.

### Философия воздуха

Воздух здесь дешёвый по вертикали и дорогой по горизонтали. Между секциями —
`{spacing.section}` 24px, внутри секции — `{spacing.lg}` 16px, внутри строки —
`{spacing.sm}` 8px. Больших пустых зон нет: это рабочий инструмент, экран должен
быть насыщен, но не тесен.

## Elevation & Depth

Глубина держится **границами и ступенью поверхности**. Тени — исключение, а не система.

| Уровень             | Приём                                                                                       | Где                                   |
| ------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------- |
| 0 (плоский)         | Без границы и тени                                                                          | Текст, инлайн-контролы в покое        |
| 1 (ступень)         | `bg-base-200` на `bg-base-100`                                                              | Чипы, hover-фон, выбранная опция меню |
| 2 (граница)         | 1px `{colors.base-300}`                                                                     | Карточки, разделители, таблицы        |
| 3 (сильная граница) | 1px `base-content/15` … `/30`                                                               | Popup-слои, контур сайдбара           |
| 4 (хедер)           | `bg-base-200` + `shadow-sm`                                                                 | `.app-header`, `z-[200]`              |
| 5 (popup)           | `bg-base-100` + 1px `base-content/15` + `shadow-xl`                                         | Меню селектов, автосаджест            |
| 6 (подсказка)       | инверсия в светлой, подъём над `base-100` в тёмной + 1px `neutral-content/12` + мягкая тень | Тултипы                               |
| Фокус               | `ring-2 ring-primary/25`, `outline: none`                                                   | Триггеры селектов                     |

Итого в коде: `shadow-lg` (13), `shadow-xl` (11), `shadow-sm` (7). Всё остальное — границы.

Тултип — единственная поверхность системы, которая **не следует ступени `base-*`**: в
светлой теме это инверсия (тёмный чип со светлым текстом), в тёмной — подъём над `base-100`.
Смысл один и тот же: «это не слой интерфейса, а временная реплика». Меню можно кликнуть,
тултип — нет, поэтому он и не повторяет оформление popup-слоя, хотя всплывает так же.
Подробности и цифры — в Components → Тултипы.

Ключевое правило popup-слоёв: **меню визуально отделено от триггера**. Триггер прозрачен и
без рамки, меню — с фоном `{colors.base-100}`, границей и `shadow-xl`, отступом `mt-1`
(4px) и радиусом `{rounded.popup}` 14px, который заметно мягче радиуса самого триггера
(`{rounded.box}` 8px). Разница радиусов — намеренная: она читается как «другой слой».

### Фокус и доступность

- Кольцо фокуса — `focus-visible:ring-2 ring-primary/25` при `focus-visible:outline-none`.
- У кнопок кольцо своё: `outline: 2px` цвета кнопки на 45% с отступом 2px (см. Кнопки).
  Чекбокс берёт кольцо кнопки, а не селекта: на квадрате 14px `ring-primary/25` почти не
  виден.
- Нативный `outline` полей формы снят в `@layer components`, но **цвет границы при фокусе
  не меняется** — фокус на полях ввода сейчас читается слабо (см. Known Gaps).
- `prefers-reduced-motion: reduce` обрезает все анимации и переходы до 0.01ms глобально.

### Движение

Задержка до появления есть у трёх элементов. У **тултипа — 250ms** (скрытие — 75ms), чтобы
курсор, проходящий над рядом аватаров или иконок, не оставлял за собой очередь всплывающих
чипов. У **плашки соединения — до 1.5s**, чтобы короткий обрыв не мигал (см. Components →
Статус соединения). У **индикатора загрузки области (`DelayedLoader`) — 300ms**, проявляется
он за 200ms: быстрая загрузка заканчивается раньше, и он не мигает. Скринридер узнаёт о
загрузке тогда же.

Стандартная длительность перехода — `duration-200` (14 употреблений), она же у
скрытия/показа хедера и смены высоты сайдбара. `duration-300` и `duration-500` —
единичные случаи для появления контента. Переходят **цвет и трансформация**, не размеры.
Исключение — слои поверх страницы, которые ничего не сдвигают: плашка соединения меняет
ширину под новый текст, а место закрытого уведомления схлопывается.

Кнопки — исключение: у них 150ms и `cubic-bezier(0.4, 0, 0.2, 1)`. Кнопку жмут, а не
разглядывают, и отклик на ней должен опережать остальную анимацию интерфейса.

Чекбокс жмут так же, поэтому цвет рамки и заливки у него переходит за те же 150ms. Галочка —
отдельно: появляется за 200ms (`opacity` + `scale` 0.5 → 1, замедление к концу), исчезает
вдвое быстрее, за 100ms (ускорение к концу). Уходящее не должно задерживать взгляд.

Всплывающий слой, который появляется сам, без действия пользователя, **уходит быстрее,
чем приходит**: появление 200ms с замедлением в конце (`cubic-bezier(0, 0, 0.2, 1)`),
скрытие 130ms с ускорением (`cubic-bezier(0.4, 0, 1, 1)`). Двигается он на 8px по
вертикали вместе с прозрачностью и **не сдвигает раскладку**: такие слои живут поверх
контента (`fixed`), а не в потоке над ним.

## Shapes

### Шкала радиусов

Радиусы задаются двумя источниками: токены DaisyUI (`--radius-*`, зависят от темы) и
утилиты Tailwind.

| Токен                | Значение | Утилита                         | Где                                                         |
| -------------------- | -------- | ------------------------------- | ----------------------------------------------------------- |
| `{rounded.sm}`       | 4px      | `rounded-sm`                    | Контур сайдбара (`rounded-l-sm` / `rounded-r-sm`), чекбоксы |
| `{rounded.md}`       | 6px      | `rounded-md`                    | Мелкие элементы, скелетоны (33), тултипы, бейджи            |
| `{rounded.box}`      | 8px      | `rounded-box`                   | **Триггеры селектов и строки опций** (20)                   |
| `{rounded.field}`    | 4px      | `rounded-field`, `btn`, `input` | Кнопки, поля ввода                                          |
| `{rounded.lg}`       | 8px      | `rounded-lg`                    | Чипы, плашки, коллауты (17)                                 |
| `{rounded.xl}`       | 12px     | `rounded-xl`                    | Карточки (6)                                                |
| `{rounded.popup}`    | 14px     | `rounded-[14px]`                | **Только popup-поверхности** (4)                            |
| `{rounded.xxl}`      | 16px     | `rounded-2xl`                   | Крупные панели (2)                                          |
| `{rounded.selector}` | 32px     | `--radius-selector`             | Тогглы — пилюли (бейджам переопределён)                     |
| `{rounded.full}`     | 9999px   | `rounded-full`                  | Аватары, иконки-кружки, счётчики (`badge-count`)            |

Потолок шкалы — 16px. Пилюльная форма (`{rounded.full}`) зарезервирована за круглыми
элементами: аватарами, иконками в кружке, счётчиками. Кнопки-пилюли системе чужды.

`{rounded.selector}` и размер селекторов (`--size-selector: 0.21875rem`) одинаковы в обеих
темах: тоггл — пилюля 21px высотой. Тот же токен скругляет DaisyUI
`.checkbox`, и на 32px он становится кругом, неотличимым от радио. Поэтому у `.checkbox`
радиус переопределён на `{rounded.sm}` 4px явно (см. Components → Чекбоксы). Бейджу радиус
задан на `.badge` напрямую, 6px (см. Components → Бейджи).

**Почему у поля 4px, а не больше.** Радиус выбран по рендеру, а не по вкусу. На обычном
мониторе (DPR 1) рамка в 1px на дуге 5–6px распадается на тусклые полупиксели: угол
выглядит тоньше прямых участков и «просвечивает». На 4px дуга рисуется одним диагональным
пикселем и читается целой, а на retina 4px тем более гладкий. Толщина рамки тут не
помогает: Chrome округляет 1.5px вниз до целого физического пикселя, и на DPR 1 это тот
же 1px. Прежде чем поднимать `--radius-field`, проверь угол на мониторе с DPR 1.

`{rounded.popup}` 14px не входит ни в одну шкалу намеренно — это единственное значение, по
которому popup-слой отличается от всего остального. Если видишь `rounded-[14px]` — это
всплывающая поверхность.

### Границы

`--border: 1.5px` в обеих темах — толщина рамки компонентов DaisyUI (поля ввода).
Разделители и контуры карточек рисуются обычным 1px `border-base-300`.
**Кнопка и чекбокс — исключения: у них 1px**, задан прямо на `.btn` и `.checkbox`. 1.5px на
кнопке читается как обводка, 1px — как край поверхности; на квадрате 14px полторы точки
рамки съедают внутреннее поле, и чекбокс выглядит жирным.

Спецификация DESIGN.md не знает под-токена `border`, поэтому границы компонентов не влезли
во front matter и живут здесь:

| Компонент                             | Граница                                                                 |
| ------------------------------------- | ----------------------------------------------------------------------- |
| `button-primary`, `button-error`      | 1px в цвет собственного фона — шва не видно                             |
| `button-neutral`                      | 1px `base-content` 14%, при наведении 24%                               |
| `button-ghost`                        | нет — прозрачна и в покое, и под курсором                               |
| `icon-action`                         | нет                                                                     |
| `text-input`, `text-input-focused`    | 1.5px `base-content` 15% (при фокусе **не меняется**)                   |
| `select-trigger`                      | нет — прозрачен в покое                                                 |
| `select-trigger-focused`              | `ring-2` `primary` 25%, `outline: none`                                 |
| `select-menu`                         | 1px `base-content` 15%                                                  |
| `tooltip`                             | 1px `neutral-content` 12%                                               |
| `checkbox`                            | 1px `base-content` 50% в светлой теме, 40% в тёмной; при наведении +15% |
| `checkbox-checked`                    | 1px в цвет заливки — шва не видно                                       |
| `sidebar-container`                   | 1px `base-content` 30%, только со стороны контента                      |
| `card`                                | 1px `{colors.base-300}`                                                 |
| `callout-error`                       | 1px `error` 30%                                                         |
| `callout-info`                        | 1px `info` 30%                                                          |
| `badge`, `badge-token`, `badge-count` | 1px `base-content` 12%; тон границу не красит                           |

### Геометрия изображений и аватаров

- Аватары — `{rounded.full}`, размер задаётся в шагах по 0.25rem (проп `width`, по умолчанию
  8 → 32px).
- Пока аватар грузится, на его месте стоит `RoundedSkeleton` того же размера — сдвига
  раскладки нет.
- Превью вложений и ссылок используют радиус карточки, не пилюлю.

## Components

> Полные исходники — `src/shared/ui/`. Ниже — контракт: что компонент обязан выглядеть
> так, а не иначе.

### Кнопки

Общий контракт всех вариантов задан в `@layer utilities` в `shared/styles/tailwind.css`.
Блок лежит именно в `utilities`, а не в `components`: базовые правила DaisyUI объявлены в
`utilities`, и из более раннего слоя их не перебить — специфичность тут не помогает,
слой сильнее.

**Кнопка плоская.** На `.btn` переопределён `--depth: 0`, и это снимает всю «объёмность»
DaisyUI разом: белый `text-shadow` на подписи, внутренний блик сверху и двойную тень снизу.
Токен переопределён на самой кнопке, поэтому поля ввода, чекбоксы и алерты своей глубины не
теряют. Тени под кнопкой нет ни в одном состоянии — иерархию держат заливка и граница,
как и везде в системе.

**Геометрия.** Высота `--size-field × 10` = **35px в обеих темах**, `btn-sm` — 28px,
`btn-xs` — 21px. Горизонтальный паддинг — 12px (`btn-sm` 10px, `btn-xs` 8px), радиус
`{rounded.field}` 4px (почему не больше — см. Шкала радиусов), граница 1px. Подпись — `{typography.button}` 13px обычного
начертания без трекинга: Verdana разрежена специально для мелкого кегля, и поджимать её
нельзя (см. Принципы типографики). Вес 400 задан явно — иначе DaisyUI ставит 600 и подпись
становится жирной.

**Наведение и нажатие.** В фон подмешивается `{colors.base-content}`: 10% под курсором,
16% на нажатии, плюс сдвиг на 0.5px вниз. В светлой теме `base-content` тёмный и кнопка
темнеет, в тёмной светлый и кнопка светлеет — правильное поведение в обеих темах получается
из одного правила, новых цветов не заводится.

**Фокус.** `outline: 2px` цвета самой кнопки на 45% с `outline-offset: 2px`; у нейтральных
и призрачных кнопок кольцо брендовое. Это единственное место, где кнопка что-то рисует за
своими границами.

**`button-primary`** — брендовый CTA.

- `btn btn-primary`. Фон `{colors.primary}`, текст `{colors.primary-content}`.
- В тёмной теме фон светлее (#1dba84), подпись тёмная (`{colors.dark-primary-content}`
  #0d1529): 7.25:1 в покое, на наведении и нажатии больше. Прежний #009966 со светлой
  подписью давал 3.26:1 и 2.87:1 под курсором, а с тёмной выглядел как заблокированная
  кнопка: средняя светлота не подходит ни белому, ни тёмному тексту.
  В светлой теме подпись пока белая и AA не проходит — см. Known Gaps.
- «Сохранить» (`SaveButton`) — тоже `btn-primary`: главное действие в системе одного цвета.
  Раньше это был неоновый `btn-info`, и рядом с зелёным «Создать» в интерфейсе было две
  главные кнопки разного цвета. Заблокирована, пока `isChanged === false`; при загрузке
  подпись заменяется на `loading-spinner`, ширина не скачет.

**`button-neutral`** — кнопка без цветового модификатора (`btn`, часто с `bg-base-100`).
Второстепенные действия: «Отменить» (`CancelButton`), «Показать ещё» в поиске, «Открыть
файл» и копирование cURL в превью вложений.

- При `--depth: 0` DaisyUI рисует ей границу в цвет фона, и на `base-100` такая кнопка
  пропадает совсем. Поэтому у неё отдельный бордер `base-content` 14%, под курсором 24%.
- Фон — `base-100` с примесью `base-content` 3%, под курсором 8%, на нажатии 13%. Не
  `base-200`: в тёмной теме он темнее страницы, и кнопка проваливалась. Примесь светлеет в
  тёмной теме и темнеет в светлой — кнопка всегда чуть приподнята над фоном и заметно
  светлее заблокированной (`base-content` 8%).
- «Отменить» раньше была `btn-outline btn-secondary`: в светлой теме серо-синяя подпись
  давала 2.67:1 и выглядела заблокированной, в тёмной маджентовая рамка кричала громче
  «Сохранить». Идёт в паре с «Сохранить» и блокируется по тому же `isChanged`.

**`button-ghost`** — иконочные и низкоприоритетные действия (31 употребление).

- `btn btn-ghost`, часто с `btn-sm` / `btn-square` / `btn-circle`.
- Под курсором — заливка `base-content` 8% (13% на нажатии) **без рамки**, подпись
  сохраняет свой цвет: `btn-ghost text-error` остаётся красной. DaisyUI вместо этого
  заливал призрачную кнопку плотным `base-200` и возвращал ей рамку.

**`button-error`** — деструктивные действия. `btn btn-error`. Подпись в светлой теме чисто
белая: розоватый `#fceeef` недотягивал до AA (4.06:1), белый даёт 4.59:1.

**Заблокированная кнопка** — подпись `base-content` 40%, фон `base-content` 8%, рамки нет.
У DaisyUI подпись гаснет до 20% и не читается вовсе.

Размеры: `btn-sm` (39) — рабочая лошадка в плотных местах, `btn-xs` (18) — внутри строк
списков, размер по умолчанию — на формах.

**Кнопка рядом с полем ввода — `btn-field`.** Поля зашиты в 42px, кнопки 35px и ниже, и
пара «поле + кнопка» в одном ряду выглядит ступенькой. `btn-field` поднимает кнопку до
высоты поля. Ряд — `flex flex-wrap gap-2`, поле `flex-1`, кнопка по ширине подписи;
сообщение об ошибке — **под рядом**, а не между полем и кнопкой.

**`icon-action`** — иконка-действие: ссылка на баг, скрепка, меню «три точки», ручка
перетаскивания. Вид один, где бы она ни стояла.

- Иконка 16px, область нажатия 28×28px. Цвет — `base-content` 70%, под курсором, на нажатии
  и при открытом меню 100%. **Подложки нет**: рядом с текстом и файлами она читалась бы
  как их часть.
- Фокус — кольцо `primary` шириной 2px **внутри** области нажатия, чтобы не наезжать на
  соседний текст. Без прозрачности: 3.65:1 в светлой теме и 6.34:1 в тёмной, а на 45%, как
  у `.btn`, выходило 1.76:1 и 2.35:1.
- Недоступная — `base-content` 40%.
- Кружок с номером шага — то же действие, что ссылка на баг: под курсором и в фокусе номер
  меняется на иконку ссылки `base-content` 100%, бордер — `base-content` 30%. Бренда нет.

**Копирование** — ответ на клик виден на самой кнопке.

- Иконка на 2s меняется на галочку `Check` того же размера, `text-success-ink`. Зелёный
  здесь значит «получилось», поэтому на наведении его нет. Размер кнопки не меняется.
- Смена плавная в обе стороны, как у галочки чекбокса: новое появляется за 200ms
  (`opacity` + `scale` 0.5 → 1), старое уходит за 100ms. Стиль —
  `copied-swap`: внутри обычное содержимое и галочка, состояние — в `data-copied`.
- Кнопка с текстом меняет подпись на «Скопировано», тоже на 2s.
- `title` и `aria-label` на это время говорят, что скопировано.
- Клик только копирует: страница не прокручивается. Прокрутка к месту — когда скопированную
  ссылку открывают: с мягким разгоном и торможением, 400–1200ms, не дальше 2.5
  экрана: остальной путь страница проходит сразу. Колесо, касание, клик или клавиша её
  останавливают. Над карточкой бага остаётся 16px. При `prefers-reduced-motion` — без
  анимации.
- Открытый по ссылке баг, шаг или комментарий выделен рамкой `primary` 80% и кольцом 2px
  `primary` 20% до первого клика. Последний баг не всегда доезжает до верха: странице некуда
  прокручиваться, и цель показывает рамка.
- Галочка — только после успешной записи в буфер. Ошибка — уведомлением, не `alert`.
- Пункт меню закрывается вместе с меню, галочку показать негде: об успехе говорит
  уведомление.

### Поля ввода

**`text-input`** / **`text-input-focused`**

- Высота **42px** (`min-height: 2.625rem`), зашита в `@layer components` для
  `.input`, `.select`, `.file-input` и их `-sm` вариантов. То есть `input-sm` **не делает
  поле ниже** — размер контролов в системе один.
- Граница — `color-mix(in oklab, base-content 15%, transparent)`, фон `{colors.base-100}`.
- При фокусе граница **не меняется**, нативный `outline` снят.

**`field-label`** — подпись над контролом.

- Класс `.field-label` (он же `.label-text`): 13px, вес 400, цвет `base-content` на 72%.

Правило: **плейсхолдер не заменяет подпись.** Для фильтров сайдбара, фильтров поиска, форм
и автосаджестов подпись обязательна. Плейсхолдер — вторичная подсказка, не имя поля.
Опустить подпись можно только в плотном инлайновом контексте (панель хедера), где смысл уже
задан окружением, — и там контролу всё равно нужно доступное имя через ARIA.

```tsx
<div className="flex flex-col gap-1.5">
  <div className="field-label">Участник</div>
  <Autosuggest placeholder="Начните вводить" />
</div>
```

### Чекбоксы

**`checkbox`** / **`checkbox-checked`** (DaisyUI `checkbox`) — квадрат с галочкой. Вид
переопределён одним блоком в `@layer utilities` файла
[`src/shared/styles/tailwind.css`](src/shared/styles/tailwind.css): разметка остаётся
daisyUI-ной, и все чекбоксы продукта получают его разом. Своего React-компонента нет.

```tsx
<input type="checkbox" className="checkbox checkbox-xs" />
```

Контракт вида:

- **Размер.** Без модификатора — 16px, `checkbox-xs` — 14px (основной, им отрисованы задачи в
  тексте), `checkbox-md` — 18px, `checkbox-lg` — 20px. Шкала daisyUI (21px по умолчанию)
  крупна для плотного экрана и переобъявлена целиком.
- **Форма.** Радиус `{rounded.sm}` 4px, рамка 1px, плоский: `--depth: 0` снимает внутренние
  тени и блики daisyUI, как у кнопки.
- **Покой** — без заливки, рамка `base-content` с альфой: 50% в светлой теме, 40% в тёмной.
  Альфы разные, потому что 3:1 к фону (WCAG 1.4.11 для границ контролов) набирается на
  разных значениях: светлая тема — 3.45:1 на `base-100` и 3.36:1 на `base-300`, тёмная —
  3.55:1 и 3.64:1. Лёгкость держит толщина 1px, а не прозрачность: на 25–35% рамка в
  светлой теме даёт 1.7–2.2:1 и пустой квадрат теряется в тексте.
- **Наведение** — рамка темнеет на 15 пунктов альфы. У отмеченного под курсором темнеет
  заливка: 10% `base-content` в цвет, как у кнопки.
- **Отмечен** — заливка и рамка `{colors.primary}`, галочка `{colors.primary-content}`.
  Галочка — SVG-маска поверх `currentColor`, штрих 2/16 размера со скруглёнными концами.
  Контраст галочки к заливке 3.67:1 в светлой теме, 7.25:1 в тёмной; заливки к фону —
  3.67:1 и 6.33:1.
- **Частично отмечен** (`indeterminate`) — та же заливка и горизонтальная черта вместо
  галочки. В продукте пока не используется.
- **Нажатие** — `scale: 0.92`: квадрат слегка проседает, раскладка не двигается.
- **Фокус** — `outline: 2px` `primary` 45% с отступом 2px, как у кнопок.
- **Заблокирован** — `opacity: 0.5`, `cursor: not-allowed`, наведение и нажатие не
  реагируют. daisyUI гасил до 0.2 — отметку не было видно.
- **Только для показа** — `checkbox-readonly` вместе с `disabled`: полная непрозрачность и
  обычный курсор. Нужен там, где чекбокс сообщает состояние, а не принимает ввод: задачи
  в чужом комментарии и вне правки в ещё не созданном баге. Выполненный пункт должен читаться так же ясно, как
  текст рядом.
- **В тексте** — `checkbox-inline`: `<label>` вокруг пункта задачи невозможен (в нём бывают
  ссылки, а текст выделяют мышью), поэтому зона нажатия расширена до 24×24px через `::after`.
  Строка с таким чекбоксом — не ниже 24px, иначе зоны соседних пунктов накладываются. Имя
  даёт `aria-label` с текстом пункта.
- **Цветовые модификаторы** daisyUI (`checkbox-error` и др.) продолжают работать: меняют
  заливку и цвет галочки, остальное — общее. В продукте пока не используются.
- **Высокий контраст и печать** — маска снимается, daisyUI подставляет символ «✔︎».

Правила применения:

- Подпись — `<label>` вокруг чекбокса и текста: кликабельна вся строка, а не квадрат 14px.
  Исключение — задачи в тексте, см. `checkbox-inline`.
- Чекбокс — выбор «да/нет», который применяется по кнопке или копится в списке. Настройка,
  которая включается сразу, — `toggle` (как в `BooleanSetting`).
- Нечитаемое `disabled` для отображения состояния не годится — нужен `checkbox-readonly`.

### Селекты

Примитивы: `SelectTrigger`, `SelectFieldLayout`, `SelectMenu`, `SelectMenuItem`
(`src/shared/ui/SelectPrimitives/`).

**`select-trigger`** — прозрачный в покое.

- `group inline-flex cursor-pointer rounded-box p-1.5 transition-colors duration-200`.
- Без рамки, без фона. Радиус `{rounded.box}` 8px, паддинг `{spacing.xs}` 6px по кругу.
- **Без шеврона.** Стрелки вниз в стандартных триггерах нет: аффорданс несут курсор,
  подпись и анимация меню.
- Высота **не фиксируется**. Триггер сжимается по контенту — это не поле ввода.
- Ширина управляется пропом `fullWidth`, не семантическим вариантом.

**`select-trigger-hover`** — фон `bg-base-200/70` появляется на `hover` и `focus-within`.
Это единственный визуальный сигнал интерактивности.

**`select-trigger-focused`** — `focus-visible:ring-2 ring-primary/25`, `outline: none`.

**`select-trigger-compact`** — исключение для `BugHeader`: `px-1 py-0.5` на триггере плюс
`bg-transparent px-2.5 py-1 group-hover:bg-base-200/70` на контенте. Осознанно теснее
базового ритма, потому что стоит в одну строку с заголовком бага.

**`select-menu`** — всплывающий слой.

- `absolute left-0 top-full z-20 mt-1 w-full rounded-[14px] border border-base-content/15 bg-base-100 p-1.5 shadow-xl`.
- Радиус 14px, отступ от триггера 4px, `z-20`.

**`select-menu-item`** — строка опции.

- `w-full cursor-pointer rounded-box px-4 py-2 text-left text-sm transition-colors hover:bg-base-200`.
- Выбранная — `bg-base-200`.
- `cursor-pointer` обязателен. Ховер меняет **только цвет**: никакого сдвига раскладки.
- Длинные подписи в меню не обрезаются, если полная читаемость важна для смысла.

**`select-placeholder`** — `text-sm text-base-content/50`, тот же размер, что у значения.

**Владение стилями.** Общие примитивы могут отдавать наружу `triggerClassName`,
`triggerContentClassName`, `menuClassName`. Доменные обёртки — **не могут**, пока у них не
появилось реального второго визуального режима. Если у компонента в продукте один стабильный
вид, этот вид зашивается внутрь.

### Селект статуса

- В сайдбарах и фильтрах закрытый триггер статуса **остаётся нейтральным**. Семантический
  цвет живёт в опциях меню, не в закрытом триггере.
- `ReportStatusSelect` использует один и тот же паттерн во всех местах появления; разница
  между одиночным и множественным выбором — поведенческая, не визуальная. Стили —
  внутренние, `triggerClassName` наружу не выставляется.
- В `BugHeader` вспомогательные состояния вроде «ожидает проверки» рендерятся **отдельным
  бейджем**, а не внутри выбранного значения и не тултипом. На широкой странице он стоит
  в строке названия слева от селекта, на узкой (`app-layout` < 36rem) — отдельной строкой
  под названием. Закрытый триггер от этого не должен расти в высоту.

### Множественный выбор

- Тот же корпус триггера: прозрачный в покое, фон на hover/focus.
- Сброс/очистка — компактное действие **внутри** триггера справа.
- Выбранные чипы рендерятся **под** триггером, не внутри него: иначе триггер прыгает по
  высоте при каждом выборе.
- Мультиселект статусов в фильтрах поиска совпадает по отступам и ховеру с сайдбарным.

### Автосаджест

Тот же язык, что у селектов, — это принципиально, а не совпадение.

- Закрытый триггер: прозрачный, фон только на ховере, тот же ритм паддинга.
- Минимальная высота 36px одна на всех: с аватаром, без него и у поля поиска — выбор и
  открытие не двигают соседей.
- Открытое состояние: фон hover/focus несёт **обёртка**, сам `input` остаётся прозрачным и
  без рамки.
- Popup — `{rounded.popup}` 14px, `border-base-content/15`, `bg-base-100`,
  `shadow-lg`/`shadow-xl`, `mt-1`.
- Строки подсказок — `{rounded.box}`, обязательный `cursor-pointer`, та же подсветка, что у
  опций селекта.
- Кнопка очистки (`.autosuggest-clear`) — абсолютная, 24×24, круглая, `opacity: .5` → `.8`
  на ховере.

### Хедер

**`app-header`** (`HeaderContainer`)

- Высота 64px (`headerHeight`), `bg-base-200`, `shadow-sm`, `px-4`, `z-[200]`.
- Объявляет контейнер: `container: app-header / inline-size`.
- Скрывается сдвигом `-translate-y-full` с `duration-200`, а не `display: none`.

**Триггеры мобильных шторок живут в области действий хедера** — не плавающей кнопкой и не
липким элементом поверх контента. Визуально они не отличаются от прочих иконочных кнопок
хедера и показываются только на той ширине контейнера, где сайдбар превращается в шторку:

```css
.header-sidebar-action {
  display: none;
  flex-shrink: 0;
}

@container app-header (max-width: 53.999rem) {
  .header-sidebar-action {
    display: flex;
  }
}
```

Состояние открытости шторки шарится между триггером в хедере и самой шторкой через
локальный провайдер/контекст. Escape-закрытие, блокировка скролла body, клик по подложке и
`aria-expanded` / `aria-modal` живут рядом с этим состоянием, а не размазаны по компонентам.

### Сайдбар

**`sidebar-container`** (`SidebarContainer`)

- Липкий внутренний слой высотой `calc(100vh - 4rem)` (или `100vh`, если хедер скрыт),
  `px-6 py-8`, `flex-col justify-between gap-4`.
- Граница со стороны контента: `border-r rounded-r-sm` для левого, `border-l rounded-l-sm`
  для правого, цвет `border-base-content/30`.
- При складывании сайдбаров под контент **двойная горизонтальная граница убирается**: боковые
  рамки и радиусы обнуляются, остаётся одна разделительная линия сверху.

```css
@container app-layout (max-width: 73.999rem) {
  .app-layout-grid--left-right .app-layout-left .sidebar-container,
  .app-layout-grid--left-right .app-layout-right .sidebar-container {
    border-inline-width: 0;
    border-radius: 0;
    border-block-start-width: 1px;
  }
}
```

### Чипы, плашки, бейджи

**`section-header-chip`** (`SectionHeaderChip`) — заголовок секции со счётчиком.

- `flex items-center gap-2 p-2 bg-base-200 rounded-lg w-fit mb-2`.
- Иконка — в кружке 20×20 `rounded-full bg-info/20`.
- Подпись — `text-sm font-medium`, с русской плюрализацией (zero/one/few/many).
- Кликабельный — `cursor-pointer hover:bg-base-300 transition-colors`;
  заблокированный — `opacity-50 cursor-not-allowed`.

**`card`** — контентная карточка (DaisyUI `card` / `card-body` / `card-title`).

- Фон `{colors.base-100}`, граница 1px `{colors.base-300}`, радиус `{rounded.xl}` 12px,
  паддинг `{spacing.lg}` 16px. Без тени.

**`callout-error`** / **`callout-info`** — семантические плашки.

- Фон семантики с альфой 5–20%, граница той же семантики 25–50%, текст — в полную силу.
- Радиус `{rounded.lg}` 8px.

**`StatusIndicator`** — иконка 16×16 в семантическом цвете + `text-sm` подпись,
`space-x-2`. Для неизвестного статуса — `text-base-content/50`, без иконки.

### Бейджи

**`badge`** (DaisyUI `badge`) — короткая метка состояния рядом с объектом: «ожидает
проверки», «Истёк», «агент», фаза в аналитике. Библиотечный вид переопределён в
`@layer utilities` файла [`src/shared/styles/tailwind.css`](src/shared/styles/tailwind.css);
React-компонента нет, разметка остаётся daisyUI-ной, как у тултипа.

```tsx
<span className="badge">агент</span>
<span className="badge badge-warning">ожидает проверки</span>
<span className="badge badge-count">+3</span>
```

Контракт вида:

- Высота 20px, паддинг 6px по бокам, радиус `{rounded.md}` 6px,
  `{typography.badge}` — 12px `font-medium`, без заглавных и без трекинга.
- **Заливки нет ни у одного бейджа**: `transparent`, форму держит граница 1px `base-content`
  12%. Серый прямоугольник спорил бы с точкой и подписью и был бы похож на кнопку.
- **Подпись всегда `base-content` в полную силу**: 18:1 в светлой теме, 14.7:1 в тёмной.
- **Цвет несёт точка 6px перед подписью**, а не заливка. Тон задаётся модификатором daisyUI
  `badge-info` / `badge-success` / `badge-warning` / `badge-error` / `badge-secondary` /
  `badge-primary`; без модификатора бейдж нейтральный и без точки. Если первым ребёнком
  бейджа стоит иконка, точки нет, а цвет тона получает иконка (14px).
- Это прямое отступление от общего правила семантики «фон с альфой + текст в полную силу».
  Бейдж мелкий, и цветная заливка на 12px делает из него пятно; к тому же жёлтый и голубой
  текст на светлом фоне не проходят AA. Плашки и коллауты по-прежнему тонируются фоном.
- **Чернила тона в светлой теме подтемнены** до ≥3:1 к фону под бейджем — на `base-100`,
  `base-200` и `base-300`. Чистые `info` (2.22:1), `warning` (1.35:1) и `secondary` (2.66:1)
  на светлом не видны, поэтому точка — это тон, смешанный со своей тёмной парой. Контраст в
  таблице — к `base-100`:

  | Тон         | Светлая тема                      | Контраст точки | Тёмная тема    |
  | ----------- | --------------------------------- | -------------- | -------------- |
  | `primary`   | чистый #009966                    | 3.65:1         | чистый, 6.3:1  |
  | `secondary` | 80% + `base-content` → #728199    | 3.95:1         | чистый, 4.3:1  |
  | `info`      | 75% + `base-content` → #008cc3    | 3.79:1         | чистый, 7.1:1  |
  | `success`   | 90% + `base-content` → #00943d    | 3.96:1         | чистый, 8.1:1  |
  | `warning`   | 55% + `warning-content` → #9d8221 | 3.72:1         | чистый, 10.4:1 |
  | `error`     | чистый #ea003e                    | 4.60:1         | чистый, 5.5:1  |

  Жёлтый смешивается с `warning-content`, а не с `base-content`: тёмно-синий уводит его в
  оливку, коричневый держит тёплый охристый оттенок. В тёмной теме контраст всех тонов не
  ниже 4.3:1, там чернила — чистый токен.

- `accent` тоном бейджа не бывает: у токена нет роли (см. Known Gaps).
- **Без переносов.** `white-space: nowrap`, `max-width: 100%`. Подпись непредсказуемой
  длины (имя команды, пользовательское значение) кладётся в `<span class="min-w-0
truncate" title="…">`; фиксированные подписи вроде «Истёк» не обрезаются.
- Цветные модификаторы daisyUI, `badge-soft`, `badge-ghost` и библиотечная заливка на
  бейдже ничего не красят: прозрачный фон и цвет подписи заданы на `.badge` напрямую.

**`badge-token`** (`badge badge-lg`) — снимаемое значение мультиселекта под триггером
(`MultipleDropdown`, `StatusDropdownToken`).

- Высота 24px, паддинг 8px слева и 2px справа — под крестик.
- Крестик — кнопка 20×20 `rounded-sm`, `text-base-content/60`, на наведении фон
  `base-content/10` и полный цвет. Подпись для скринридера — в `aria-label`.
- Статус в токене показывается **той же иконкой, что в меню**, а не точкой: значение
  узнаётся по одному знаку в обоих местах.

**`badge-count`** (`badge badge-count`) — счётчик: «+N» скрытых значений в триггере.

- Единственный бейдж-пилюля: `{rounded.full}`, минимальная ширина равна высоте, цифры
  `tabular-nums` — соседние счётчики не прыгают по ширине.
- Голые числа в строке (статистика багов в сайдбаре, длительности в аналитике) бейджем не
  оборачиваются, но тоже идут с `tabular-nums`.

### Аватар

**`avatar`** (`Avatar`) — `{rounded.full}`, размер `width × 0.25rem` (по умолчанию 32px),
до загрузки — `RoundedSkeleton` того же размера.

Участник репорта известен раньше своего имени: пока имя едет, на его месте `RoundedSkeleton`.
Имя не загрузилось — аватар по умолчанию.

### Тултипы

**`tooltip`** (DaisyUI `tooltip` + `data-tip`) — короткая реплика о том, что произойдёт.
Библиотечный вид переопределён в `@layer utilities` файла
[`src/shared/styles/tailwind.css`](src/shared/styles/tailwind.css); отдельного React-компонента
нет, разметка остаётся daisyUI-ной.

```tsx
<div className="tooltip tooltip-bottom" data-tip="Назначить ответственным">
  <button type="button" aria-label="Назначить ответственным">
    …
  </button>
</div>
```

Контракт вида:

- `{typography.caption}` 12px — **не** `text-sm`. Подсказка мельче интерфейса вокруг.
- Паддинг 4px/8px, радиус `{rounded.md}` 6px, ширина по контенту, потолок 16rem.
- Поверхность разная по темам, и это главное в компоненте:

  | Тема    | Поверхность                                 | Отношение к странице                     |
  | ------- | ------------------------------------------- | ---------------------------------------- |
  | Светлая | `{colors.neutral}` #0d1529                  | инверсия: тёмный чип на светлой странице |
  | Тёмная  | `base-100` + 10% `base-content` → ≈ #2e353d | подъём: чип **светлее** страницы         |

  В тёмной теме инверсия не работает. `{colors.dark-neutral}` #09090b темнее фона
  `{colors.dark-base-100}` #1d232a, и такой чип читается как дыра в странице, а не как
  всплывший над ней слой. Поэтому там поверхность поднимается над `base-100` подмешиванием
  10% `base-content` — ровно так же, как тёмные темы вообще показывают высоту.
  Вилка узкая: ниже 8% отрыв от фона падает под 1.2:1 и подъём перестаёт читаться, выше
  16% чип начинает спорить с контентом. 10% — рабочая середина.

- Всё это залито на **85%** поверх `backdrop-filter: blur(10px) saturate(140%)`; текст —
  `{colors.neutral-content}`, граница 1px `neutral-content/12`.
- Во front matter стоит чистый `{colors.neutral}`: значение оттуда читают линтеры и чужие
  инструменты, а ни альфу, ни второй вариант под тёмную тему формат выразить не умеет —
  они живут здесь и в CSS.
- Контраст держится с запасом в обеих темах: текст на светлом чипе 12.3:1, на тёмном —
  9.8:1. Отрыв самого чипа от фона в тёмной теме всего 1.28:1, поэтому границу и тень
  убирать нельзя: без них подъём не читается.
  Граница — то, что отделяет чип от тёмного фона в тёмной теме, где тень не работает.
- Прозрачность задаётся как `color-mix(in oklab, var(--tt-bg) 85%, transparent)`, то есть
  **поверх** `--tt-bg`, а не вместо него: цветовые модификаторы daisyUI (`tooltip-primary`
  и остальные) продолжают работать, хотя в продукте пока не используются.
- Размытие обязательно идёт в паре с прозрачностью. Без него сквозь чип читается контент, и
  подсказка выглядит грязной, а не лёгкой. Браузеру без `backdrop-filter`
  (`@supports not`) подкладывается плотный `--tt-bg`.
- Контраст текста от прозрачности почти не страдает: на белом фоне 12.3:1, в тёмной теме
  15.4:1 — запас к порогу AA больше чем двукратный.
- Тень мягкая и низкая: `0 8px 24px -12px` чёрного 45%. Это не `shadow-xl` popup-слоя.
- **Хвостика-стрелки нет.** Связь с триггером держит зазор 6px (`--tt-off`), а не указатель.
- Текст выключен **влево** и переносится по `text-wrap: pretty`: подсказка на две строки
  читается как фраза, а не как центрированная надпись.
- Появление — 250ms задержки, скрытие — 75ms; обе величины в
  `@media (prefers-reduced-motion: no-preference)`.
- `z-index: 300` — следующая ступень шкалы после хедера (200) и шторки сайдбара (270).
  Значение работает внутри своего контекста наложения: из шторки тултип наружу не всплывёт,
  но соседей в ней перекроет.

Правила применения:

- Тултип **дополняет** видимый интерфейс, а не заменяет его. Единственный носитель смысла из
  него не делают: на тач-устройствах ховера нет и подсказка не покажется никогда.
- Для иконочной кнопки текст тултипа дублируется в `aria-label` — скринридер `data-tip`
  не читает.
- Вешай `tooltip` на обёртку, а фокусируемый элемент клади внутрь: daisyUI показывает чип по
  `:has(:focus-visible)`, то есть по фокусу **потомка**. На самой кнопке с классом `tooltip`
  подсказка с клавиатуры не появится.
- Внутри — фраза, а не абзац: одна-две строки. Длинному тексту место в интерфейсе.

### Разметка в тексте

Тексты репорта — комментарии, шаги, результат — хранятся в markdown и показываются
отрисованными (`MarkdownText`, стили в
[`src/shared/ui/MarkdownText/MarkdownText.css`](src/shared/ui/MarkdownText/MarkdownText.css)).
Редактора с кнопками нет: в поле видно исходник со звёздочками, форматирование ставится
с клавиатуры.

Шкала внутри карточки своя, мельче обычной: заголовок разметки не должен спорить с
заголовком бага.

| Элемент               | Размер                              | Вес |
| --------------------- | ----------------------------------- | --- |
| `h1`                  | 18px                                | 600 |
| `h2`                  | 16px                                | 600 |
| `h3`–`h6`             | 14px                                | 600 |
| Текст, списки, цитата | по контексту (`text-sm` в карточке) | 400 |

Контракт вида:

- **Отступ между блоками — `0.75em`**, у заголовков сверху `1em`. Пустая строка исходника
  занимает целую строку (20px), и зазор меньше `0.75em` читается как слипшийся текст.
  Первый и последний блок своих внешних отступов не имеют: коробка задаёт поля сама.
- **Цитата** — полоска 2px `base-content/20` слева и текст на 72%. Фона нет: внутри
  карточки ещё одна заливка превращается в слоёный пирог.
- **Код** — подложка `{colors.base-200}`, радиус 4px, 0.9em от текста вокруг. Блок кода
  прокручивается по горизонтали, строки не переносятся: перенос ломает отступы в логах.
- **Таблица** — тонкие бордеры `base-content/15`, обёртка с горизонтальной прокруткой.
  Внутри карточки она редкость, но текст без неё читается хуже, чем с ней.
- **Ссылки** — `text-info` с подчёркиванием и переходом в `text-primary` на наведении,
  всегда в новой вкладке с `rel="noopener noreferrer"`.
- **Картинки не загружаются**: адрес из текста показывается ссылкой. Внешний адрес в
  репорте — чужой сервер, и открытие репорта не должно его дёргать.
- **Чекбоксы задач** (`- [ ]`) переключаются кликом и пробелом, не открывая правку: в
  исходнике меняется один символ, запись сохраняется сразу. Если поле уже правят, отметка
  ложится в черновик. Доступны в шагах, результатах и своих комментариях; в остальных
  случаях — `checkbox-readonly`: неактивны, но не приглушены.
- **Переносы строк сохраняются** (`remark-breaks`): одиночный перенос в тексте остаётся
  переносом, иначе старые репорты слиплись бы в абзацы.

### Статус соединения

**`system-status`** (`SystemBanner`) — чип о состоянии сети и realtime-соединения:
«нет интернета», «переподключаемся», «не удаётся восстановить», деградированный режим,
«соединение восстановлено».

- Плавает по центру на 8px ниже хедера, `fixed`, `z-[190]` — над контентом, но под
  хедером (200): меню и тултипы хедера живут в его слое и открываются поверх чипа.
  Раскладку не двигает.
- Оформлен как popup-слой: `bg-base-100`, 1px `base-content/15`, `shadow-xl`,
  `{rounded.popup}` 14px, `text-sm`. Не полоса на всю ширину и не сплошная заливка
  семантики.
- Тон несёт иконка 16px без подложки, в чернилах семантики: `text-warning-ink` — нет сети,
  переподключение и деградация; `text-error` — соединение не восстанавливается;
  `text-success-ink` — восстановлено. Подпись остаётся, цвет — не единственный носитель смысла.
- Переподключение — `LoaderCircle` с `animate-spin`; остальное статично.
- Уже 640px (`sm`) кнопка действия встаёт под текст, а иконка — по первой строке: в одной
  строке с кнопкой сообщение сжималось до пяти строк. Кнопка там 35px, а не `btn-xs`:
  это одиночное действие на тач-экране.
- Тайминги: обрыв сокета показывается, только если длится дольше 1.5s — короткий обрыв
  (сон вкладки, смена сети) чинится сам и не должен мигать. Если чип уже на экране, эти
  1.5s в нём остаётся прежний статус. Отсутствие сети показывается
  сразу. Если проблема была видна, чип 2s говорит «Соединение восстановлено» и уходит сам;
  после снятия деградированного режима — просто уходит.
- Крестик 24×24, как в уведомлениях, скрывает чип до смены статуса: на телефоне чип закрывает
  заголовок страницы. У «Соединение восстановлено» крестика нет — оно уходит само.
- Когда сеть вернулась, «Нет интернета» держится до 600ms: сокет обычно поднимается быстрее,
  и «Переподключаемся» между двумя сообщениями только мелькнуло бы.
- Смена одного статуса на другой — на месте, без повторного въезда: за 200ms чип плавно
  меняет размер, новый текст проявляется, цвет иконки перетекает. Размер здесь анимируется
  в виде исключения: чип `fixed` и раскладку не двигает.
- Движение — по правилу самопоявляющихся слоёв из «Движение»: 200ms на появление, 130ms на
  скрытие. Скрытый чип получает `visibility: hidden` и `inert`: не ловит клики и фокус.
- Живой регион `role="status"` смонтирован всегда, иначе скринридер пропускает первое
  сообщение.

### Уведомления

**`toast`** (`NotificationToaster`, `ToastNotificationItem`) — ответ на действие: «сохранено»,
«не удалось сохранить». Живёт в правом нижнем углу, до пяти штук, новое сверху.

- Поверхность та же, что у `system-status`: `bg-base-100`, 1px `base-content/15`, `shadow-xl`,
  `{rounded.popup}` 14px. Заливки семантикой нет: несколько цветных плашек подряд кричат
  громче содержимого.
- Тон несёт иконка 16px слева: `text-success-ink`, `text-error`, `text-warning-ink`,
  `text-info-ink`.
- Заголовок — `text-sm font-medium`, пояснение — `text-sm` `base-content/70`. Повторы одного
  уведомления считает `badge badge-count` («×3») рядом с заголовком.
- Ширина 360px, на узком экране — вся ширина минус по 16px с краёв.
- Стопка не выше места под хедером: лишнее прокручивается, новое уведомление остаётся на виду.
- Кнопка действия — `btn-xs`, уже 640px — 35px, как в `system-status`. Крестик 24×24,
  кольцо фокуса — как у кнопок.
- Движение — по правилу самопоявляющихся слоёв: 200ms на появление, 130ms на уход, сдвиг 8px.
  Место закрытого уведомления схлопывается за 200ms, и соседние съезжают плавно.
- Наведение и фокус с клавиатуры останавливают автозакрытие, пока не уйдут оба.
- Ошибка — `role="alert"`, остальные — `role="status"`.

### Иконки

**Lucide React** (`lucide-react`), единственная библиотека иконок.

```tsx
import { Bug, Settings } from "lucide-react";

<Bug className="w-4 h-4" />   // рядом с text-sm
<Bug className="w-5 h-5" />   // рядом с text-base
```

Размер иконки привязан к размеру соседнего текста: 16px к `text-sm`, 20px к `text-base`.
Цвет — от семантики контекста, не задаётся отдельно.

## Do's and Don'ts

### Do

- Строй иерархию ступенью поверхности `base-100 → base-200 → base-300` и границами.
- Оставляй триггеры селектов и автосаджестов **прозрачными в покое**; фон — только на
  `hover` / `focus-within`.
- Держи компактные контролы на ритме `p-1.5` (6px).
- Ставь видимую подпись над контролом в сайдбарах, фильтрах и формах.
- Отделяй popup от триггера: `{rounded.popup}` 14px + граница + `shadow-xl` + `mt-1`.
- Пиши в тултипе действие («назначить ответственным»), а не название объекта.
- Дублируй текст тултипа в `aria-label`, если кнопка иконочная.
- Давай семантику как «фон с альфой + текст в полную силу»: `bg-error/10 text-error`.
- Задавай градации текста альфой `base-content`, а не новыми цветовыми токенами.
- Используй `.app-main` для внешнего паддинга страницы и ничего не добавляй поверх.
- Предпочитай container queries (`cqi`, `clamp`, `auto-fit`) брейкпойнтам вьюпорта.
- Держи `cursor-pointer` на каждой кликабельной строке меню и подсказки.
- Оборачивай чекбокс с подписью в `<label>`, чтобы кликалась вся строка.
- Показываешь отметку, которую нельзя менять, — `checkbox-readonly` вместе с `disabled`.
- Правь цвета в oklch в `tailwind.css`; hex в этом файле — производная.
- Зашивай стабильный вид внутрь доменного компонента, а не выставляй `triggerClassName`.
- Давай бейджу тон модификатором (`badge badge-warning`): цвет несёт точка, подпись
  остаётся `base-content`.
- Обрезай непредсказуемую подпись бейджа внутренним `truncate` с полным текстом в `title`.

### Don't

- Не рисуй шеврон в стандартном триггере селекта.
- Не задавай триггеру селекта фиксированную высоту — он сжимается по контенту.
- Не тонируй закрытый триггер статуса семантическим цветом; цвет живёт в опциях меню.
- Не клади выбранные чипы мультиселекта внутрь триггера — он начнёт прыгать по высоте.
- Не добавляй `px-*` / `py-*` / `p-*` на корневую обёртку роутовой страницы.
- Не выставляй `triggerClassName` у доменных обёрток вроде `ReportStatusSelect`.
- Не заменяй подпись поля плейсхолдером и не делай плейсхолдер мельче `text-sm`.
- Не подключай веб-шрифты и не переноси метрики макетов, свёрстанных под Inter.
- Не добавляй градиенты, glassmorphism, свечения и декоративные заливки. Прозрачность с
  размытием разрешена ровно одному компоненту — тултипу.
- Не превышай радиус 16px и не делай кнопки-пилюли.
- Не заменяй границы тенями: `shadow-*` — только у popup-слоёв и хедера.
- Не возвращай тултипу хвостик-стрелку и не поднимай его текст до `text-sm`.
- Не прячь в тултип единственное объяснение механики: без ховера её не найдут.
- Не двигай раскладку на ховере: меняется цвет, не размеры.
- Не вставляй системные статусы в поток над контентом: появление полосы сдвигает весь
  экран. Статус — плавающий слой поверх (`system-status`).
- Не заводи новый цветовой токен, пока не исчерпал существующие 10 семантических ролей.
- Не полагайся на `input-sm` для уменьшения высоты поля — она зафиксирована на 42px.
- Не заливай бейдж цветом семантики и не крась его подпись: ни `badge-soft`, ни
  `bg-warning/15`, ни `text-warning` на бейдже.
- Не делай бейдж пилюлей, кроме счётчика, и не пиши в нём заглавными.
- Не давай подписи бейджа переноситься на вторую строку.
- Не опускай альфу рамки чекбокса ради лёгкости: ниже 50% в светлой теме пустой квадрат
  не дотягивает до 3:1.
- Не делай чекбокс круглым и не возвращай ему `--radius-selector`: круг — это радио.

## Responsive Behavior

Система адаптируется **по ширине контейнера**, а не вьюпорта. Медиазапросы к вьюпорту
в раскладке не используются.

### Контрольные точки контейнеров

| Контейнер    | Ширина               | Что меняется                                                              |
| ------------ | -------------------- | ------------------------------------------------------------------------- |
| `app-header` | < 53.999rem (864px)  | Появляется `.header-sidebar-action` — триггер шторки                      |
| `app-layout` | ≥ 36rem (576px)      | В шапке бага бейдж «ожидает проверки» встаёт из-под названия в его строку |
| `app-layout` | ≥ 54rem (864px)      | Один сайдбар встаёт в строку: `"left main"` или `"main right"`            |
| `app-layout` | < 73.999rem (1184px) | У сложенных сайдбаров снимаются боковые рамки и радиусы                   |
| `app-layout` | ≥ 74rem (1184px)     | Оба сайдбара в строку: `"left main right"`                                |

Ширина сайдбара в строке — `minmax(14rem, clamp(15rem, 20–24cqi, 18.75rem))`.

### Стратегия сворачивания

- **Сайдбары**: строка → стопка **под** контентом (`main` идёт первым в grid-areas).
  На узком контейнере они превращаются в шторки, триггеры уезжают в хедер.
- **Сложенные сайдбары** занимают всю ширину, включая внутренний липкий слой.
- **Сетки карточек**: `.responsive-card-grid` через `auto-fit` / `minmax(18rem, 1fr)` —
  количество колонок считает браузер, ручных ступеней нет.
- **Отступы страницы**: `clamp(1rem, 3cqi, 1.5rem)` по горизонтали и
  `clamp(1rem, 3cqi, 2rem)` по вертикали — непрерывное масштабирование, не ступени.

### Тач-цели

- Поля ввода — 42px, выше минимальных 44px не поднимаются, но и не опускаются ниже.
- Кнопки размера по умолчанию — 35px, `btn-sm` — 28px, `btn-xs` — 21px; в обеих темах
  одинаково. На тач-устройствах `btn-sm` и `btn-xs` в одиночных действиях не годятся —
  только внутри строк списка, где вся строка кликабельна.
- Триггеры селектов сжимаются по контенту; в тач-контексте им нужен внешний паддинг.
- Чекбокс — 14–16px, сам по себе мишенью не годится: кликабельной делает строку `<label>`.

### Движение и предпочтения

`prefers-reduced-motion: reduce` глобально обрезает анимации и переходы до 0.01ms.
CSS-анимации дополнительно оборачивать не нужно. На `element.animate()` это правило не
действует: такой код проверяет `prefers-reduced-motion` сам, как `useStatusMorph`.

### Изображения

Аватары держат квадрат и не кропятся; на время загрузки место занимает скелетон того же
размера, чтобы не было сдвига раскладки.

## Iteration Guide

1. Правь **один компонент за раз** и называй его именем токена из `components:`.
2. Перед новой секцией реши, на какой ступени поверхности она живёт: `base-100` (фон
   страницы), `base-200` (поднятая), `base-300` (граница/третий уровень).
3. Текст по умолчанию — `{typography.body}` 16px; всё, что внутри контролов, — 14px.
4. Новый цвет заводи только после того, как убедился, что ни одна из 10 семантических
   ролей не подходит. Правь oklch в `tailwind.css`, потом обнови hex здесь.
5. Новый вариант компонента — **отдельная запись** в `components:`, а не проп-развилка
   внутри существующей.
6. Прежде чем добавить проп стилизации доменному компоненту, проверь, есть ли реальный
   второй визуальный режим. Нет — зашей стиль внутрь.
7. Проверяй обе темы. `{colors.secondary}` и `{colors.accent}` меняют роль между темами
   сильнее всего — на них ломается чаще всего.
8. После правок прогони проверки фронтенда: `npm run lint`, `npm run build`,
   `npx steiger ./src --fail-on-warnings`.
9. Провалидируй сам этот файл официальным линтером спецификации:
   `npx @google/design.md lint DESIGN.md`. Ошибок быть не должно; про ожидаемые
   предупреждения — в Known Gaps.

## Known Gaps

- **Кольцо фокуса у полей снято.** daisyUI рисует `outline: 2px` с отступом 2px по
  `:focus`, и в карточке бага оно читалось как ошибка, особенно на коробке результата.
  Правило снято в [`tailwind.css`](src/shared/styles/tailwind.css) **вне слоёв**: внутри
  `@layer components` его не перебить, daisyUI объявляет своё позже. Фокус теперь читается
  только по посветлевшей границе поля.
  - _Предложение:_ вернуть видимый фокус отдельным токеном — кольцо `ring-primary/25` из
    раздела «Фокус и доступность», но тоньше библиотечного.
  - _Почему важно:_ у поля есть каретка, а у коробки результата в режиме просмотра её нет,
    и фокус на ней держится на одной границе.
  - _Риски:_ правило общее для `input`, `textarea`, `select` и `file-input`, поэтому любое
    изменение трогает все формы продукта сразу.

- **`btn-primary` в светлой теме не проходит WCAG AA: 3.65:1** (белый на #009966, порог
  для обычного текста — 4.5:1; на наведении 4.35, на нажатии 4.84). `btn-info`, `btn-error`
  и `btn-primary` в тёмной теме уже починены, см. Components → Кнопки. Здесь так не
  выйдет: тёмная подпись на изумруде даёт 4.95:1 в покое, но под курсором фон темнеет, и на
  нажатии контраст падает до 3.75.
  - _Предложение:_ затемнить светлый `--color-primary` с L 59.6% до 53% (#008453, белый
    даёт 4.73:1 в покое и больше на наведении). Тёмная тема уже на своём значении и не
    меняется.
  - _Почему важно:_ «Сохранить» теперь тоже `btn-primary`, так что 3.65:1 у самой частой
    кнопки форм.
  - _Риски:_ светлый бренд уйдёт от #009966, который узнаётся как цвет продукта. Темнее
    станут и 21 `text-primary`, ссылки, `border-primary`, подложки `bg-primary/10`, кольцо
    фокуса. Нужен визуальный проход по светлой теме и согласование бренда; это решение не для правки кнопок.
- **В тёмной теме бренд и success почти одного цвета**: `{colors.dark-primary}` #1dba84
  и `{colors.dark-success}` #00d390 — один оттенок (163°), разница только в светлоте 70% и
  76%. Так было и раньше, но после осветления бренда они сблизились.
  - _Предложение:_ увести success по оттенку в сторону жёлто-зелёного (~150°, как в светлой
    теме), бренд не трогать.
  - _Риски:_ зелёные статусы в тёмной теме сменят характер; проверить бейджи и аналитику.
- **`text-info` на белом — 2.22:1** (21 употребление). Смена `info-content` чинит только
  подпись на сплошной заливке, а не голубой текст на фоне страницы.
  - _Предложение:_ отдельный токен для текста (или `text-info` → затемнённый оттенок в
    светлой теме), фон `bg-info/10` оставить как есть.
  - _Риски:_ плашки и статусы аналитики на `bg-info` и `text-info` визуально разъедутся;
    нужен обход всех 21 места.
- **Подпись кнопки — 13px вместо прежних 14px**, запас по читаемости меньше. После
  починки контраста это не блокер, но `btn-primary` в светлой теме на 13px — самый слабый
  случай.
  - _Предложение:_ если бренд не затемняем, вернуть кнопкам 14px хотя бы для `btn-primary`.
  - _Риски:_ кнопки снова станут шире, в плотных тулбарах возможны переносы; и в шкале
    появится развилка размера по цвету кнопки.
- **Радиус поля 4px строже, чем 6px у Linear, на который ориентировался редизайн.** Это
  осознанная цена чистого угла на DPR 1 (см. Shapes → «Почему у поля 4px»).
  - _Предложение:_ ничего не делать, пока в аудитории заметна доля мониторов с DPR 1.
    Вернуться, если перейдём на рамку через `outline` / SVG или DPR 1 перестанет быть
    массовым.
  - _Риски:_ 6px без смены техники рамки возвращает «просвечивающий» угол на обычных
    мониторах.
- **`btn-xs` — 21px, `btn-sm` — 28px** в обеих темах: для одиночных тач-целей не годятся
  (минимум 44px), как и до редизайна. Раньше в тёмной теме они были 24 и 32px, что тоже
  ниже минимума.
  - _Предложение:_ на `(pointer: coarse)` расширять кликабельную область псевдоэлементом
    (`::after` с отрицательным `inset`) до 44px, не меняя видимый размер.
  - _Риски:_ соседние маленькие кнопки в строке начнут перекрывать зоны друг друга —
    нужен минимальный `gap`. Класс `.tooltip` на самой кнопке сломает приём: тултип рисует
    себя через `::before` / `::after` (сейчас таких сочетаний нет).
- **Фокус на полях ввода почти не виден.** В `@layer components` при `:focus` цвет границы
  выставлен в то же значение, что и в покое, а `outline` снят. Кольцо `ring-primary/25` есть
  только у триггеров селектов.
- **`{colors.accent}` практически не используется** (по одному употреблению фона и текста) и
  меняет характер между темами: голубой #71d1fe в светлой, бирюзовый #00d3bb в тёмной. Роль
  не определена.
- **`{colors.secondary}` меняет роль между темами**: нейтральный серо-синий #8fa0b8 в
  светлой, насыщенная маджента #f43098 в тёмной. Из кнопок продукта он ушёл вместе с
  «Отменить», но роль токена так и не определена.
- **Шкала градаций текста не канонизирована**: в коде живут 40/50/55/60/70/72/80/90/100.
  Значения 55, 90 и 100 — единичные.
- **Тултип обрезается прокручиваемым предком.** Чип рисуется псевдоэлементом внутри
  триггера, поэтому любой `overflow: hidden` / `auto` выше по дереву его срежет — например
  панель мобильной шторки сайдбара (`.report-sidebar-drawer-panel`, `overflow-y: auto`).
  Лечится только выносом во всплывающий слой (`popover` / floating-ui); пока — не вешать
  тултипы на элементы у самых краёв прокручиваемых панелей.
- **Тултип не открывается на тач-устройствах.** Механизм — CSS `:hover`, тапа он не знает.
  Поэтому подсказка остаётся вторым слоем объяснения, а не первым.
- **Моноширинного токена нет.** Код, идентификаторы и хеши рендерятся Verdana.
- **Тёмная тема не переключается вручную** — только `prefers-color-scheme`. Тумблера в
  интерфейсе нет.
- **Состояний ошибки и валидации полей формы система не описывает** — они собираются
  из семантических утилит по месту.
- Токены `--depth: 1` и `--noise: 0` в теме оставлены дефолтными DaisyUI. У кнопок и
  чекбоксов `--depth` переопределён в 0 (см. Components → Кнопки, Чекбоксы); поля ввода и
  алерты свою объёмность от DaisyUI по-прежнему получают.
- **Рамка чекбокса в светлой теме заметнее, чем у Linear.** Там пустой квадрат светлее, но
  ниже 3:1; у нас 50% `base-content` ради 3.45:1. Мягче сделать можно только толщиной (уже
  1px) или ценой контраста.
- **Отклонения от спецификации DESIGN.md, сделанные осознанно.** Спецификация рассчитана
  на одну тему, поэтому тёмная выражена префиксом `dark-*` в `colors:`. Линтер помечает
  эти 29 токенов как `orphaned-tokens` — они и не могут быть отреферены из `components:`,
  где значение одно. Он же даёт `contrast-ratio` на компонентах с `backgroundColor:
transparent`: `transparent` разбирается как `#00000000`, из-за чего прозрачные в покое
  триггеры выглядят провалом контраста. Ещё одно `contrast-ratio` — у `checkbox-checked`:
  линтер меряет галочку порогом текста 4.5:1, а для графики контрола порог 3:1, и 3.65:1
  его проходит. Все три класса предупреждений ожидаемы;
  ошибок (`errors`) быть не должно.
- **Иконки статусов вне бейджей остаются в чистом тоне.** `StatusIndicator`, карточка репорта
  и статистика сайдбара красят иконку `iconColor` (`text-warning`, `text-info`), и в светлой
  теме жёлтые часы «Фикс» на белом — около 1.3:1. Чернила для этого уже есть — утилиты
  `text-warning-ink`, `text-info-ink`, `text-success-ink`, `text-secondary-ink`.
  - _Предложение:_ перевести на них `iconColor` в `reportStatusMap` / `bugStatusMap`.
  - _Риски:_ меняется вид статусов во всех меню и карточках; отдельный визуальный проход.
