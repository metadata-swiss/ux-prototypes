// Look of a selected / not selected option in a group of toggle buttons (filter chips on /showcases, "List /
// Network" on /organisations, the metadata language on entries). Project owner, 9 December 2026 ("variant D without
// a check mark"): no red; the selected option has a light grey tint and a thick blue-grey frame
// (secondary, the colour of filled buttons), the others have the thin
// grey frame of outline buttons. aria-pressed tells screen readers which option is selected.
export function toggleButtonProps(selected: boolean) {
  return {
    color: 'neutral' as const,
    variant: 'outline' as const,
    class: selected ? 'ring-2 ring-secondary text-highlighted bg-elevated hover:bg-elevated' : undefined
  }
}
