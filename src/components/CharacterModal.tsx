import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { getDetailRows } from '../formatCharacter'
import type { Character } from '../schemas'

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

export default function CharacterModal({ character, onClose }: { character: Character; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const pressStartedOnOverlay = useRef(false)
  const pressEndedOnOverlay = useRef(false)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    const previousPadding = document.body.style.paddingRight
    // Compensate for the scrollbar that disappears, so the page doesn't jump sideways.
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`
    closeRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      // Focus outside the dialog (e.g. after clicking its body): pull it back in.
      if (!panelRef.current.contains(document.activeElement)) {
        e.preventDefault()
        closeRef.current?.focus()
        return
      }
      const items = panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      document.body.style.paddingRight = previousPadding
      // If the opening card is gone (list changed while open), fall back to the search field.
      const target = previouslyFocused?.isConnected ? previouslyFocused : document.querySelector<HTMLElement>('input[type="search"], input')
      target?.focus()
    }
  }, [])

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
      onMouseDown={(e) => {
        pressStartedOnOverlay.current = e.target === e.currentTarget
      }}
      onMouseUp={(e) => {
        pressEndedOnOverlay.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        // Close only when the press AND the release both happened on the overlay,
        // so drags between the overlay and the panel (in either direction) don't dismiss it.
        if (e.target === e.currentTarget && pressStartedOnOverlay.current && pressEndedOnOverlay.current) onClose()
        pressStartedOnOverlay.current = false
        pressEndedOnOverlay.current = false
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="character-modal-title"
        tabIndex={-1}
        className="relative my-auto flex w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl dark:bg-slate-800 sm:flex-row focus:outline-none"
      >
        <button
          ref={closeRef}
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-xl leading-none text-white hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-lime-500"
        >
          ×
        </button>
        <img
          src={character.image}
          alt={character.name}
          className="aspect-square w-full object-cover sm:aspect-auto sm:w-1/2 sm:min-h-full"
        />
        <div className="p-6 sm:w-1/2">
          <h2 id="character-modal-title" className="mb-3 text-xl font-bold text-slate-900 dark:text-slate-100">
            Details
          </h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
            {getDetailRows(character).map(({ label, value }) => (
              <div key={label} className="contents">
                <dt className="font-medium text-slate-500 dark:text-slate-400">{label}:</dt>
                <dd className="break-words text-slate-900 dark:text-slate-100">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>,
    document.body,
  )
}
