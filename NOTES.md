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
