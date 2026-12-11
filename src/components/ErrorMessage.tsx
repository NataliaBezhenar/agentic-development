interface Props {
  message: string
  onRetry: () => void
}

export default function ErrorMessage({ message, onRetry }: Props) {
  return (
    <div role="alert" className="mx-auto my-4 max-w-md rounded-lg border border-red-500 bg-red-950 p-4 text-center text-red-200">
      <p className="mb-3">Failed to load characters: {message}</p>
      <button onClick={onRetry} className="rounded bg-red-500 px-4 py-1.5 font-medium text-white hover:bg-red-400">
        Retry
      </button>
    </div>
  )
}
