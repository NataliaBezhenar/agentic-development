import { z } from 'zod'

export const CharacterStatusSchema = z.enum(['Alive', 'Dead', 'unknown']).catch('unknown')

export const CharacterSchema = z.object({
  id: z.number(),
  name: z.string(),
  status: CharacterStatusSchema,
  type: z.string(),
  image: z.string(),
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
