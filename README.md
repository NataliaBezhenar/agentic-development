# Rick and Morty Gallery

A catalog page with character cards (image, name, status, type) from the [Rick and Morty API](https://rickandmortyapi.com/documentation).

**Stack:** TypeScript, Vite, React, Tailwind CSS, Zod.

## Commands

```bash
npm install     # install dependencies
npm run dev     # start the dev server
npm run build   # type-check and build for production
npm run lint    # lint the code
```

## Notes

- The API responds with 20 characters per page. The gallery shows 12 at a time and "Show more" reveals the next 12, fetching the next API page when needed.
- API responses are validated at runtime with Zod (`src/schemas.ts`), and the TypeScript types are inferred from those schemas.
