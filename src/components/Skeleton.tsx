/** Bloco com brilho lento, usado enquanto o conteúdo carrega. */
export default function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`shimmer ${className}`} aria-hidden="true" />
}
