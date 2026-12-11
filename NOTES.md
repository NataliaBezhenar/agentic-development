# Notes

## Feature 1

### Prompt

Створи сторінку-каталог з картками Rick and Morty Gallery. Сторінка англійською мовою.
Дані бери з Rick and Morty API
Документація API: https://rickandmortyapi.com/documentation.
Стек: Typescript/Vite/React/Tailwind css.
Готово, коли на сторінці галерея з 12 карток. На кожній картці - зображення, під ним name, status, type. Також сторінка має хедер з надписом  Rick and Morty Gallery. Поки дані завантажуються, видно індикатор. Якщо запит не вдався, з'являється повідомлення про помилку. Під листом карток є кнопка 'Show more', яка завантажує наступні 12 карток
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими

### Plan changes

None

### Plan

##### Context

The repo is empty apart from NOTES.md (`# Notes`). We need a "Rick and Morty Gallery" catalog page (English UI) built with TypeScript, Vite, React and Tailwind CSS, fed by https://rickandmortyapi.com/api/character. Done means a gallery of 12 cards (image, then name, status, type), a header reading "Rick and Morty Gallery", a loading indicator, an error message when a request fails, and a "Show more" button that loads the next 12 cards.

Decisions made with the user: project in the repo root, Tailwind v4, client-side slicing by 12, and on a "Show more" error keep the cards and show an error with Retry.

##### Steps

1. **Write NOTES.md first (before any code).** Add a `Feature 1` section with `Prompt` (the original prompt, verbatim), `Plan changes` (in Ukrainian, or `None`) and `Plan` (this plan, with every heading shifted three levels deeper).
2. **Scaffold Vite in the repo root.** Run `npm create vite@latest . -- --template react-ts`, keeping the existing NOTES.md and .git. Then `npm i` and `npm i tailwindcss @tailwindcss/vite`. Add the `tailwindcss()` plugin to `vite.config.ts` and put `@import "tailwindcss";` in `src/index.css`. Remove the template demo files (App.css, assets, counter code).
3. **API layer: `src/api.ts`.** Define the `Character` type (id, name, status, type, image) and a `fetchCharactersPage(page)` function. It calls `GET /character?page=N`, throws on a non-OK response, and returns `{ results, hasNext: info.next !== null }`.
4. **Hook: `src/useCharacters.ts`.** The hook holds `buffer` (everything fetched so far), `visible` (initially 12), `nextApiPage`, `hasNextApi`, `loading` and `error`.
   - On mount it fetches page 1 (20 items) and shows the first 12.
   - `showMore()` raises `visible` by 12. If the buffer would then hold fewer than `visible` items and the API has more, it fetches the next API page (20 items, so the buffer is topped up as needed).
   - `canShowMore` is true while `visible < buffer.length` or the API still has pages.
   - On error, `error` is set and the cards stay. `retry()` repeats the failed fetch.
   - Guard against React StrictMode double fetches and against duplicate clicks (ignore calls while `loading`).
5. **Components.**
   - `Header.tsx`: an `<h1>` with "Rick and Morty Gallery".
   - `CharacterCard.tsx`: `<img>` with alt text, then name, status and type below it. Show "—" when `type` is empty, which is common in the API. Status gets a small colored badge (Alive, Dead or unknown).
   - `Spinner.tsx`: an animated Tailwind spinner with `role="status"`.
   - `ErrorMessage.tsx`: error text and a Retry button.
   - `App.tsx`: header, then a responsive grid (1 to 4 columns). The spinner appears on the initial load and as the button label or an inline spinner while fetching more. The error block appears when a request fails. At the bottom, the "Show more" button, hidden or disabled when `!canShowMore` and disabled while loading.
6. **Cleanup.** Set the `<title>` to "Rick and Morty Gallery" in `index.html`. Run `npm run build` and `npm run lint` to confirm there are no TS or lint errors.

##### Critical files

`NOTES.md`, `vite.config.ts`, `index.html`, `src/index.css`, `src/main.tsx`, `src/App.tsx`, `src/api.ts`, `src/useCharacters.ts`, `src/components/{Header,CharacterCard,Spinner,ErrorMessage}.tsx`

##### Verification (in a real browser via Chrome tools, against `npm run dev`)

- **Initial load.** The spinner is visible while data loads (throttle the network to catch it). Then exactly 12 cards appear, each with an image, name, status and type. The header text is correct.
- **Show more.** After one click there are 24 cards (this needs the second API page, since the first returns 20). After a second click there are 36. Check that there are no duplicate cards.
- **Error state.** Block `rickandmortyapi.com` requests or go offline.
  - Initial load: the error message appears and no cards are shown.
  - "Show more": the cards stay, the error and Retry appear, and Retry recovers.
- **Console.** Read the console messages and network requests and report every error verbatim.
- **Report.** Say what was checked, what was seen, and what was not checked, for example: responsive breakpoints beyond one viewport, other browsers, and reaching the end of all 826 characters if I don't click through it all.

### Code review

Було два запуски /code-review, усі знахідки рівня Nit.

Перший запуск, 6 знахідок, і що вирішив користувач:

1. `src/api.ts:23`: відповідь API не валідується, використовується просте приведення типів. Вирішено: виправити, перевірити форму відповіді, невідомий status замінювати на `unknown`.
2. `src/useCharacters.ts:21`: немає AbortController і таймауту, запит, що завис, лишає спінер назавжди. Вирішено: виправити (abort + таймаут).
3. `src/App.tsx:21`: немає обробки порожнього стану. Вирішено: додати, показувати скелетони карток з індикаторами завантаження.
4. `src/useCharacters.ts:47`: `visible` збільшується до того, як дані отримано. Вирішено: змінювати показ карток лише після отримання даних.
5. `NOTES.md:33`: затверджений план розходиться з кодом. Вирішено: нічого не робити.
6. `README.md:1`: README лишився шаблонним від Vite. Вирішено: виправити, як було запропоновано (короткий опис проєкту й команди).

Другий запуск, 5 знахідок: знову валідація відповіді API, відсутній запасний колір статусу в `src/components/CharacterCard.tsx:16`, відсутність abort/таймауту, відсутнє обмеження `visible` після невдалого докачування і шаблонний README. Щодо нього користувач вирішив: для частини знахідок додати Zod для валідації відповідей API під час виконання, описати перевикористовувані Zod-схеми і виводити типи через `z.infer` без дублювання.

### After review

Прохання користувача під час рев'ю:

- Пояснити, як буде виправлена знахідка 1 (я пояснив: перевірка форми відповіді та запасний варіант для невідомого статусу, нічого ще не змінено).
- Виправити знахідки 1, 2, 3, 4 і 6 за рішеннями вище, знахідку 5 не чіпати.
- Додати Zod для валідації відповідей API, перевикористовувані схеми, типи через `z.infer`.
- Усі зміни стосуються Feature 1, окремого розділу Feature 2 не створювати, а оновлювати Feature 1.
- Документацію і плани писати українською.
- Виправлення внесено в код: Zod-схеми в `src/schemas.ts` з типами через `z.infer`, валідація та таймаут 10 с в `src/api.ts`, abort і показ карток лише після даних у `src/useCharacters.ts`, скелетони й порожній стан в `src/App.tsx`, оновлений README. Знахідку 5 не чіпав.
- Окремо до рев'ю користувач просив виправити фон: внизу сторінки колір не збігався з рештою, я додав темний фон для `body` у `src/index.css`.

### Browser check

Chrome, `http://localhost:5199`, dev-сервер Vite:

- Відкрив сторінку: побачив хедер «Rick and Morty Gallery», `<title>` з тим самим текстом, 12 карток із зображенням, name, status, type (порожній type показано як «—») і кнопку «Show more»; скріншот підтвердив верстку.
- Тричі натиснув «Show more» скриптом: стало 24, 36, 48 карток, усі зображення унікальні.
- Сповільнив `fetch` на 2,5 с і перемонтував застосунок: бачив спінер без карток, потім 12 карток.
- Підмінив `fetch` на відмову і перемонтував: бачив «Failed to load characters: Failed to fetch» з Retry, карток 0, кнопки «Show more» немає.
- Повернув робочий `fetch` і натиснув Retry: з'явилися 12 карток.
- Підмінив `fetch` на відповідь 500 і натиснув «Show more»: побачив помилку «Request failed with status 500» з Retry, 20 карток, кнопки «Show more» немає.
- Повернув робочий `fetch` і натиснув Retry: помилка зникла, стало 24 картки, «Show more» знову є.
- Прочитав консоль: помилок немає, лише два службові debug-повідомлення Vite (`connecting...`, `connected.`).
- Не перевірено: фон `body` після виправлення, адаптивні брейкпоінти, інші браузери, кінець списку з 826 персонажів. Помилки симулювалися підміною `fetch`, а не реальним відключенням мережі. Мережевий інструмент не показав запитів до API, тож завантаження підтверджують лише самі картки.

Після виправлень з рев'ю (той самий dev-сервер, `http://localhost:5199`):

- Відкрив сторінку: 12 карток, кнопка «Show more».
- Тричі натиснув «Show more»: стало 24, 36, 48 карток, усі зображення унікальні.
- Сповільнив `fetch` на 2 с і перемонтував застосунок: побачив 12 скелетонів без карток, потім 12 карток; після «Show more» побачив 12 скелетонів під 12 наявними картками, потім 24 картки.
- Підмінив відповідь на `{}`: побачив «Unexpected response from the server» з Retry; на HTML-тіло з кодом 200 те саме повідомлення.
- Підмінив відповідь так, що першому персонажу `status` став `Zombie`: сторінка показала 12 карток, а бейдж першого був сірим (`unknown`).
- Підмінив відповідь на `{info: {next: null}, results: []}`: побачив «No characters found», карток і «Show more» немає.
- Підмінив `fetch` на відповідь 500 і натиснув «Show more»: лишилося рівно 12 карток, з'явилися помилка й Retry; після Retry з робочим `fetch` стало 24 картки.
- Підмінив `fetch` на такий, що ніколи не завершується, і перемонтував: приблизно через 10,6 с побачив «Request timed out» з Retry, після Retry з робочим `fetch` з'явилися 12 карток.
- Порівняв `background-color` у браузері: `body` і обгортка застосунку мають однаковий колір (`oklch(0.129 0.042 264.695)`).
- Прочитав консоль: помилок немає.
- Не перевірено: візуально нижню частину сторінки на скріншоті, адаптивні брейкпоінти, інші браузери, кінець списку з 826 персонажів, реальне відключення мережі (помилки симулювались підміною `fetch`).


## Feature 2

### Prompt

Додай над каталогом поле пошуку за іменем - name.
Якщо пошук іде через API, використай наявну функцію запиту з https://rickandmortyapi.com/documentation#filter-characters.
Коли нічого не знайдено, сторінка показує повідомлення про це. 
Готово, коли показуються ті картки, які співпадають по імені з значенням в полі пошуку. Якщо не було знайдено нічого, відображується повідомлення що нічого не знайдено. Під полем пошуку додай лічильник - знайдено 4 результата з 825 наприклад, де 825 - загальна кількість результатів на сервері. всі тексти в інтерфейсі англійською мовою. Поки поле пошуку не активне, лічильник не показується. Якщо нічого не знайдено, лічильник не показується.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

- План має бути написаний українською мовою (першу версію плану було складено англійською).

### Plan

##### Контекст

Галерея (Vite/React/Tailwind/Zod) показує персонажів по 12 через `fetchCharactersPage` у `src/api.ts`, яку викликає хук `useCharacters` у `src/useCharacters.ts`. Додаємо над каталогом поле пошуку за іменем через фільтр API `?name=` (https://rickandmortyapi.com/documentation#filter-characters), лічильник «Found X of Y» під полем і повідомлення, коли нічого не знайдено. Усі тексти інтерфейсу англійською.

Рішення, погоджені з користувачем: debounce ~400 мс під час вводу (без кнопки); у лічильнику X = `info.count` відфільтрованої відповіді, Y = загальна кількість персонажів без фільтра; «Show more» працює і для результатів пошуку; «пошук не активний» = порожнє (після trim) поле, тоді лічильник прихований.

##### Кроки

1. **Спершу NOTES.md (до будь-якого коду).** Додати розділ `## Feature 2` з підрозділами `### Prompt` (промпт без змін), `### Plan changes` (українською) і `### Plan` (цей план, заголовки на три рівні нижчі).
2. **`src/schemas.ts`.** Додати `count: z.number()` до `PageInfoSchema`; `CharactersPageSchema` також повертає `count`.
3. **`src/api.ts`.** Розширити наявну `fetchCharactersPage(page, signal, name?)`: URL будується через `URLSearchParams` (`page` і, якщо не порожнє, `name`). API відповідає 404, коли збігів немає, тому за заданого `name` і статусу 404 повертаємо `{ results: [], hasNext: false, count: 0 }` замість помилки. Інші помилки поводяться як раніше. Таймаут і валідація Zod перевикористовуються.
4. **`src/useCharacters.ts`** стає `useCharacters(query: string)`.
   - Новий стан `total`: `info.count` без фільтра. Береться з першої нефільтрованої відповіді; якщо перше завантаження вже з пошуком, один раз у фоні запитуємо нефільтровану сторінку 1 і зберігаємо результат. Помилка цього запиту лише ховає «of Y», картки не страждають.
   - Новий стан `count`: `info.count` поточного запиту.
   - Ефект за `query` скасовує запит, що виконується, скидає `buffer`, `visible`, `nextApiPage`, `hasNextApi`, `error` і завантажує сторінку 1 для нового запиту. Він замінює поточний ефект «лише при монтуванні»; перевірка `ctrl.signal.aborted` лишається, щоб застарілі відповіді не перезаписували нові.
   - `showMore` і `retry` лишаються, але передають поточний запит.
5. **Компоненти.**
   - Новий `src/components/SearchBar.tsx`: поле з підписом (placeholder "Search by name", `aria-label`) і рядок лічильника `Found {count} result(s) of {total}` (однина/множина), який видно лише коли запит непорожній, немає помилки й завантаження, а `count > 0`.
   - `App.tsx`: тримає стан `input` і debounced `query` (400 мс, trimmed; хелпер `src/useDebouncedValue.ts`). `SearchBar` рендериться над сіткою. Наявне повідомлення "No characters found" показується, коли завантаження завершилось з нулем результатів, зокрема для пошуку.
6. **Перевірка збірки.** `npm run build` і `npm run lint`.

##### Ключові файли

`NOTES.md`, `src/schemas.ts`, `src/api.ts`, `src/useCharacters.ts`, `src/App.tsx`, нові `src/components/SearchBar.tsx` і `src/useDebouncedValue.ts`

### Code review

Запущено `/code-review` двічі.

Перший прогін (5 знахідок):

1. Pre-existing, `src/App.tsx`: на першому рендері «No characters found» блимає, бо `loading` спочатку `false`. Рішення: виправити (ініціалізувати `loading` як `true`). Виправлено.
2. Nit, `src/useCharacters.ts`: невдалий фоновий запит `total` ніколи не повторюється, помилку проковтує `.catch(() => {})`. Рішення: виправити, як запропоновано. Виправлено.
3. Nit, `src/App.tsx`: лічильник зникає на кожен клік «Show more» під час пошуку. Рішення: виправити, як запропоновано. Виправлено.
4. Nit, `src/useCharacters.ts`: після зміни запиту старі картки лишаються до скидання стану в ефекті, один рендер із новим `query` і старими `characters`. Рішення: не просили виправляти, код не змінено.
5. Nit, `src/api.ts`: будь-який 404 із `name` вважається «нічого не знайдено», навіть для пізніших сторінок чи відповіді проксі. Рішення: не просили виправляти, код не змінено.

Другий прогін (5 знахідок, усі Nit). Рішень щодо них ще немає, код не змінено:

1. `src/App.tsx`: «No characters found» може блимнути на один кадр при переході від пошуку без результатів до нового запиту.
2. `src/App.tsx`: лічильник і картки попереднього запиту видно один рендер після зміни debounced `query`.
3. `src/useCharacters.ts`: ефект фонового запиту `total` залежить від `count`, тому перезапускається (скасовує й дублює запит) при кожній зміні `count`, а стійка помилка повторюється на кожен «Show more».
4. `src/components/SearchBar.tsx`: блок `aria-live` рендериться умовно, тож скрінрідери можуть не озвучити лічильник.
5. `src/api.ts`: 404 із `name` не перевіряється за тілом відповіді й оминає валідацію Zod.

### After review

- Виправити знахідку 1 (ініціалізувати `loading` як `true` або додати прапорець «has loaded»).
- Виправити знахідку 2 (повторювати запит `total`, як запропоновано).
- Виправити знахідку 3 (не ховати лічильник під час «Show more», як запропоновано).
- Пояснень просити не доводилось.

### Browser check

Перевірено в Chrome на dev-сервері `http://localhost:5199/` (Vite, що вже працював; мій власний `npm run dev` не стартував через lock).

- Відкрив сторінку: 12 карток, 12 зображень, поле пошуку є, лічильника немає.
- Клікнув у поле й ввів "rick": 12 карток із "Rick" в імені, лічильник «Found 107 results of 826», кнопка «Show more».
- Двічі натиснув «Show more» (через JS): 24, потім 36 карток, усі з "rick" в імені; одне повторюване ім'я в alt (імовірно різні персонажі з однаковим іменем, за id не перевіряв).
- Ввів "zzzz": 0 карток, текст «No characters found», лічильника немає.
- Очистив поле: знову 12 карток, лічильника немає.
- Швидко ввів "mor", через 150 мс "morty": 12 карток Morty, лічильник «Found 68 results of 826», старі результати не лишились.
- Ввів "  rick sanchez " (з пробілами): 4 картки Rick Sanchez, лічильник «Found 4 results of 826».
- Прочитав консоль: лише два службові повідомлення Vite (`connecting`, `connected`), помилок немає.
- Після виправлень перезавантажив сторінку, ввів "rick" і натиснув «Show more»: стало 24 картки, лічильник увесь час «Found 107 results of 826» (стежив через MutationObserver), не зникав.
- Після виправлень знову прочитав консоль: повідомлень немає (відстеження консолі почалось лише з цього виклику, тож повідомлення під час самого завантаження сторінки могли не потрапити).
- Не перевірялось: помилка мережі під час пошуку з Retry, мобільні розміри, скрінрідер.

## Feature 3

### Prompt

Додай перемикач світлої і темної теми.
Вибрана тема зберігається після перезавантаження сторінки.
Готово, коли в верхньому правому куті під хедером на одному рівні з полем пошуку бачимо іконку перемикання тем  світлої і темної, праворуч від поля пошуку. Начальна тема  -  збережений вибір, потім системна тема, і темна лише тоді, коли системна тема недоступна.  Вибрана тема лишається після перезавантаження.
План та записи в  NOTES.md українською мовою. 
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 3» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

- Об'єднати дублікати: прибрати з розділу «Plan» заголовок «Feature 3: перемикач світлої і темної теми» (розділ уже має заголовок «Feature 3») і перенести план перевірки «Перевірка (у браузері)» у підрозділ «Browser check».

### Plan

##### Контекст

Галерея (Vite/React/Tailwind v4) зараз лише темна: усі кольори жорстко задані slate/lime-класами в `App.tsx`, `Header.tsx`, `SearchBar.tsx`, `CharacterCard.tsx`, `SkeletonCard.tsx`, `ErrorMessage.tsx` і `index.css`. Додаємо перемикач теми праворуч від поля пошуку (на одному рівні з ним, під хедером) і зберігаємо вибір між перезавантаженнями.

Рішення, погоджені з користувачем:
- Іконка показує дію: сонце в темній темі, місяць у світлій.
- Початкова тема: збережений вибір → системна (`prefers-color-scheme`) → темна, лише якщо системну визначити неможливо.
- Поки вибір не збережено, сторінка реагує на зміну системної теми наживо. Після першого кліку на перемикач вибір зберігається і системна тема більше не впливає.
- Світла палітра: світлий slate-фон, темніший lime (600/700) для акцентів, щоб був контраст.
- Тему ставимо до першого малювання маленьким inline-скриптом в `index.html`, щоб не було спалаху не тієї теми.

##### Кроки

1. **Спершу NOTES.md (до будь-якого коду).** Додати розділ `## Feature 3` з підрозділами `### Prompt` (промпт без змін), `### Plan changes` (українською, або None) і `### Plan` (цей план без змін, заголовки на три рівні нижчі).
2. **`src/index.css`.** Додати `@custom-variant dark (&:where(.dark, .dark *));`, щоб `dark:` працював від класу `dark` на `<html>`. Базовий `body` отримує світлий фон і `dark:bg-slate-950`. Додати `color-scheme: light` / `dark` для рідних елементів (поле `type="search"`, скролбар).
3. **`index.html`.** Inline-скрипт у `<head>` до завантаження бандла: читає `localStorage['theme']` (`'light'` / `'dark'`, у `try/catch`, бо сховище може бути недоступне); якщо немає, перевіряє `window.matchMedia('(prefers-color-scheme: dark)')`: збіг → dark, `matches === false` при наявному `matchMedia` → light; якщо `matchMedia` недоступний → dark. Додає або знімає клас `dark` на `document.documentElement`.
4. **`src/useTheme.ts`** (новий хук, тримає логіку теми в одному місці).
   - Стан `theme: 'light' | 'dark'`; початкове значення читається з класу `dark` на `<html>`, який уже виставив скрипт з кроку 3.
   - `toggleTheme()`: перемикає тему, записує в `localStorage` (у `try/catch`), оновлює клас на `<html>`.
   - Ефект: поки в `localStorage` немає вибору, підписується на `change` у `matchMedia` і оновлює тему наживо; після збереженого вибору підписка не діє.
5. **`src/components/ThemeToggle.tsx`** (новий). Кнопка з inline-SVG (сонце / місяць), розмір під висоту поля пошуку (`h-10 w-10`), `aria-label` («Switch to light theme» / «Switch to dark theme»), `title`, видимий focus-ring. Рамка й фон узгоджені з полем пошуку.
6. **Розкладка (`App.tsx`, `SearchBar.tsx`).** У `App.tsx` над сіткою рядок `flex items-start gap-3`: `SearchBar` (`flex-1`) і `ThemeToggle` праворуч. `items-start` тримає кнопку на одному рівні з полем, а лічильник лишається під полем пошуку. У `SearchBar` прибрати зовнішній `mb-6` і перенести відступ на рядок у `App.tsx`. Рядок лежить у тому самому контейнері `max-w-6xl`, тож кнопка опиняється в правому верхньому куті контенту під хедером.
7. **Світлі варіанти кольорів** (пара «світлий / `dark:` темний») у всіх компонентах:
   - `App.tsx`: `bg-slate-50 text-slate-900` / `dark:bg-slate-950 dark:text-slate-100`; допис «No characters found»: `text-slate-500` / `dark:text-slate-400`.
   - `Header.tsx`: `bg-white border-slate-200` / `dark:bg-slate-900 dark:border-slate-700`; заголовок `text-lime-700` / `dark:text-lime-400`.
   - `SearchBar.tsx`: поле `bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-lime-600` / темні поточні значення; лічильник `text-slate-600` / `dark:text-slate-400`.
   - `CharacterCard.tsx`: `bg-white` + тонка рамка / `dark:bg-slate-800`; ім'я `text-slate-900` / `dark:text-slate-100`; тип `text-slate-600` / `dark:text-slate-400`; бейджі статусу: світлі `bg-green-100 text-green-800`, `bg-red-100 text-red-800`, `bg-slate-200 text-slate-700` / поточні темні.
   - `SkeletonCard.tsx`: `bg-white` і `bg-slate-200` / `dark:bg-slate-800` і `dark:bg-slate-700`.
   - `ErrorMessage.tsx`: `border-red-300 bg-red-50 text-red-800` / `dark:border-red-500 dark:bg-red-950 dark:text-red-200`.
   - Кнопка «Show more»: `bg-lime-600 text-white hover:bg-lime-500` / `dark:bg-lime-500 dark:text-slate-900 dark:hover:bg-lime-400`.
8. **Перевірка збірки.** `npm run build` і `npm run lint`.

##### Ключові файли

`NOTES.md`, `index.html`, `src/index.css`, `src/App.tsx`, `src/components/SearchBar.tsx`, `Header.tsx`, `CharacterCard.tsx`, `SkeletonCard.tsx`, `ErrorMessage.tsx`, нові `src/useTheme.ts` і `src/components/ThemeToggle.tsx`

### Code review

Запущено `/code-review` п'ять разів. Усі знахідки, крім однієї, Nit.

Перший прогін (7 знахідок). Рішення: виправити 3, 4, 5, 6, 7; 1 і 2 не обирались.

1. `src/useTheme.ts`: `addEventListener` на `MediaQueryList` падає в старому Safari. Не обрано (виправлено пізніше, див. другий прогін).
2. `src/useTheme.ts`: `hasSaved` ставиться, навіть якщо запис у `localStorage` не вдався. Не обрано (виправлено пізніше, див. четвертий прогін).
3. `src/useTheme.ts`: немає синхронізації між вкладками (подія `storage`). Виправлено.
4. `src/components/ThemeToggle.tsx`: висота кнопки жорстко 42 px під поле пошуку. Виправлено.
5. `index.html`: логіка теми дублюється в inline-скрипті й хуку, немає `<meta name="color-scheme">`. Виправлено.
6. `Header.tsx`, `SearchBar.tsx`: порядок класів змішаний. Виправлено.
7. `NOTES.md`: помилка в слові «лічить» і розбіжність `h-10 w-10` з кодом. Виправлено: слово замінено на «тримає»; розмір у плані не міняв (план має лишатися без змін), 42 px зазначено в «Browser check».

Другий прогін (7 знахідок: 1 Important, 6 Nit). Рішення: виправити лише 1, з детальними вимогами.

1. Important, `src/useTheme.ts`: застосунок падає в старих браузерах без `addEventListener` на `MediaQueryList`. Виправлено.
2. `hasSaved` при невдалому записі. Не обрано.
3. Подія `storage` ігнорує видалення ключа. Не обрано (виправлено пізніше).
4. Контраст «Show more» у світлій темі. Не обрано (виправлено пізніше).
5. Жорстка ширина кнопки `w-[42px]`. Не обрано (виправлено пізніше).
6. `NOTES.md`: план розходиться з кодом (`items-start`, `h-10 w-10`). Не обрано, план лишився без змін.
7. Дублювання логіки теми. Не обрано (виправлено пізніше).

Третій прогін (5 Nit). Рішення: виправити лише 5.

1. Очищення збереженого вибору в іншій вкладці не повертає до системної теми. Не обрано (виправлено пізніше).
2. `hasSaved` при невдалому записі. Не обрано.
3. Жорстка ширина кнопки. Не обрано.
4. Контраст «Show more» і плейсхолдера. Не обрано.
5. Дублювання логіки теми між `index.html` і `useTheme.ts`. Виправлено: ключ і медіа-запит у `src/themeConfig.ts`, значення в `index.html` підставляє плагін у `vite.config.ts`.

Четвертий прогін (4 Nit). Рішення: виправити всі.

1. Контраст «Show more», плейсхолдера й «Retry» у світлій темі. Виправлено.
2. `hasSaved` ставиться при невдалому записі. Виправлено (ставиться лише після успішного запису).
3. Логіка теми дублюється. Виправлено: функція `resolveTheme` у `src/themeConfig.ts`, яку використовують хук і inline-скрипт.
4. Жорстка ширина кнопки, змінний `aria-label` без `aria-pressed`. Виправлено: розмір із `--control-size`, `aria-label="Dark theme"` і `aria-pressed`.

П'ятий прогін (5 Nit). Рішення ще немає, код не змінено.

1. `src/useTheme.ts`: при невдалому записі користувацький вибір не зберігається в пам'яті, тож наступна зміна системної теми його перезапише.
2. `vite.config.ts`: підстановки через `replaceAll` зі строкою можуть зіпсувати текст, якщо в ньому є `$&`, `$'` тощо.
3. `index.html`: без плагіна Vite в скрипті лишаються голі `__THEME_*__` і він кидає `ReferenceError`.
4. `src/useTheme.ts`: початкова тема береться з класу `dark` на `<html>`, без звірки зі сховищем і системною темою, якщо скрипт не виконався.
5. `src/useTheme.ts`: обробник `storage` не перевіряє `e.storageArea`.

### After review

- Перший прогін: виправити знахідки 3, 4, 5, 6 і 7 (синхронізація вкладок; вирівнювання висоти кнопки; дублювання скрипта й `color-scheme`; порядок класів; помилки в `NOTES.md`).
- Другий прогін: виправити знахідку 1 (підписка на системну тему): перевірити наявність `matchMedia`, використати `addEventListener`, інакше `addListener`, інакше нічого не робити; відписуватись тим самим API; перевірити сценарії сучасного й старого браузера, відсутність `matchMedia` і обох API, зміну світла/темна й очищення при unmount.
- Третій прогін: виправити знахідку 5 (дублювання логіки теми).
- Четвертий прогін: виправити всі знахідки.
- П'ятий прогін: рішення щодо знахідок ще не було.
- Пояснень просити не доводилось.

### Browser check

Запланована перевірка (з плану):

Запустити `npm run dev` і в Chrome перевірити:
1. Нормальний сценарій: кнопка праворуч від поля пошуку, на одному рівні, під хедером; клік перемикає тему на всіх елементах (хедер, поле, картки, бейджі, скелетони, помилка, «Show more»); іконка змінюється.
2. Початкова тема: порожнє сховище + емуляція системної світлої / темної теми (DevTools «Emulate prefers-color-scheme» або CDP) → відповідна тема.
3. Збережений вибір: після кліку й перезавантаження тема лишається, `localStorage.theme` відповідає; збережений вибір має перевагу над системною темою.
4. Живе слідкування: без збереженого вибору зміна емуляції системної теми оновлює сторінку; зі збереженим вибором не оновлює.
5. Немає спалаху: перший кадр після перезавантаження вже у вибраній темі (перевірка класу `dark` на `<html>` до завантаження React).
6. Лічильник пошуку лишається під полем, а кнопка не зсувається; вузька ширина (мобільна) не ламає рядок.
7. Консоль без помилок; у звіті вказати, що не перевірялось (наприклад, реальна зміна теми в ОС, Safari/Firefox, відсутність `matchMedia`).

Фактичний результат:

Перевірено в Chrome на dev-сервері `http://localhost:5199/` (Vite, що вже працював; мій власний `npm run dev` не стартував через lock, але HMR підхопив зміни). Системна тема в цьому браузері світла.

- Відкрив сторінку, очистив `localStorage`, перезавантажив: світла тема, 12 карток, кнопка праворуч від поля, верх кнопки й поля на одній висоті (109 px); кнопка була 40 px проти 42 px у поля, тому я вирівняв її.
- Клікнув на кнопку (через JS): клас `dark` на `<html>`, `localStorage.theme = "dark"`, іконка стала сонцем, на скриншоті хедер, поле й картки темні.
- Перезавантажив зі збереженим `dark`: сторінка темна, попри світлу системну тему; повторний клік зберіг `light`.
- Записав у сховище `garbage` і перезавантажив: сторінка світла, тобто взято системну тему.
- Клікнув у поле пошуку й ввів «rick» (перший клік промахнувся повз поле, текст не ввівся; після повторного кліку ввівся): 107 результатів, лічильник «Found 107 results of 826» під полем, кнопка лишилась праворуч.
- Клікнув перемикач у стані пошуку: тема стала світлою, лічильник лишився; картка й хедер білі, заголовок lime-700.
- Спробував змінити вікно до 400 px: в'юпорт не змінився (`innerWidth` 1769), вузьку ширину не перевірено.
- Прочитав консоль: лише службові повідомлення Vite, помилок немає.
- Після виправлень першого прогону: висота кнопки й поля 42 px, після збільшення шрифту поля до 24 px обидва 54 px; є `<meta name="color-scheme">`; синтетична подія `storage` зі значенням `dark` зробила сторінку темною.
- Другий прогін, підписка на тему: у Node перевірив допоміжну функцію з підробленими об'єктами (сучасний API, `addListener`, жодного API): усі три варіанти пройшли.
- Другий прогін, хук у Chrome: змонтував хук із підробленим `matchMedia` для сучасного API, `addListener`, без жодного API, без `matchMedia` і зі збереженим вибором: зміна світла/темна працює, відписка при unmount іде тим самим API, збережений вибір підписки не створює. Перший запуск показав стару помилку, бо моя заміна в `useTheme.ts` не спрацювала через CRLF; після виправлення пройшло.
- Третій прогін: зберіг `dark`, перезавантажив: сторінка темна, клік дає `light`; консоль показала один виняток через мою помилку в імені імпорту (`THEME_THEME_STORAGE_KEY`), після виправлення перезавантаження дало чисту консоль.
- Четвертий прогін, розміри: `aspect-square` дав ширину кнопки 22 px і був замінений на `--control-size`; після цього кнопка й поле 42×42 px, при кореневому шрифті 20 px 52,5 px, кнопка квадратна.
- Четвертий прогін, збереження: клік дав `aria-pressed="true"` і `theme=dark`; після видалення ключа й `localStorage.clear()` (синтетичні події `storage`) сторінка повернулась до світлої системної; із заблокованим `setItem` клік усе одно перемкнув тему на темну.
- Четвертий прогін, контраст: «Show more» у світлій темі має колір rgb(73,125,0), контраст з білим 4,98:1; консоль без помилок, скриншот світлої теми нормальний.
- Збірка: `npm run build` проходить; `npm run lint` дає одне попередження `set-state-in-effect` у `src/useCharacters.ts` (не з цієї фічі).
- Не перевірялось: живе слідкування за реальною зміною системної теми ОС (емулювати не вдалося), слідкування після невдалого запису в сховище, реальні Safari 13 і Firefox, відсутність спалаху на першому кадрі (лише порядок скриптів і вміст `dist/index.html`), вузька ширина, світлі стани «Retry» і скелетонів, обмін між двома справжніми вкладками.
