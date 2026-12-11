import { z } from 'zod'

/** Optional field: null/missing is fine; a malformed value becomes null, with a console warning so API drift is visible. */
const lenient = <T extends z.ZodType>(schema: T) =>
  schema.nullish().catch((ctx) => {
    console.warn('Unexpected value in API response, showing a dash instead:', ctx.error.issues)
    return null
  })

export const CharacterStatusSchema = z.enum(['Alive', 'Dead', 'unknown']).catch('unknown')

export const CharacterSchema = z.object({
  id: z.number(),
  name: z.string(),
  status: CharacterStatusSchema,
  // The API sometimes sends an empty string; tolerate null/missing too, so one bad record can't reject the page.
  type: z.string().nullish().transform((v) => v ?? '').catch(''),
  image: z.string(),
  species: lenient(z.string()),
  gender: lenient(z.string()),
  origin: lenient(z.object({ name: z.string().nullish().catch(null) })),
  location: lenient(z.object({ name: z.string().nullish().catch(null) })),
  episode: lenient(z.array(z.string())),
  created: lenient(z.string()),
})

export const PageInfoSchema = z.object({
  next: z.string().nullable(),
  count: z.number(),
})

export const CharactersResponseSchema = z.object({
  info: PageInfoSchema,
  results: z.array(CharacterSchema),
})

/** Shape the app works with: the raw API response reduced to results and a next-page flag. */
export const CharactersPageSchema = CharactersResponseSchema.transform(({ results, info }) => ({
  results,
  hasNext: info.next !== null,
  count: info.count,
}))

export type CharacterStatus = z.infer<typeof CharacterStatusSchema>
export type Character = z.infer<typeof CharacterSchema>
export type CharactersResponse = z.infer<typeof CharactersResponseSchema>
export type CharactersPage = z.output<typeof CharactersPageSchema>
