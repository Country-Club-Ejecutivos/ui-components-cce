'use client'

import * as React from 'react'
import { Command as CommandPrimitive } from 'cmdk'
import { Loader2, Search } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Popover, PopoverAnchor, PopoverContent } from '../ui/popover'
import { CommandEmpty, CommandGroup, CommandItem, CommandList } from '../ui/command'

export interface SearchSuggestionData {
  id: string
  title: string
  subtitle?: string
  imageUrl?: string | null
}

export interface SearchSuggestionProps {
  suggestion: SearchSuggestionData
  className?: string
}

/** Generic suggestion row: avatar (or initials fallback) + title + optional subtitle. */
export function SearchSuggestion({ suggestion, className }: SearchSuggestionProps) {
  const initials = suggestion.title
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0]?.toUpperCase())
    .join('')

  return (
    <div className={cn('flex min-w-0 items-center gap-3', className)}>
      <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xs font-medium text-muted-foreground">
        {suggestion.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={suggestion.imageUrl} alt="" className="size-full object-cover" />
        ) : (
          initials || '?'
        )}
      </span>
      <div className="flex min-w-0 flex-col text-left">
        <span className="truncate text-sm font-medium">{suggestion.title}</span>
        {suggestion.subtitle && (
          <span className="truncate text-xs text-muted-foreground">{suggestion.subtitle}</span>
        )}
      </div>
    </div>
  )
}

export interface UserSearchProps<T extends SearchSuggestionData = SearchSuggestionData> {
  /** Called with the trimmed query once it reaches `minLength`, debounced by `debounceMs`. */
  onSearch: (query: string) => Promise<T[]> | T[]
  onSelect: (item: T) => void
  /** Customize how each suggestion row renders. Defaults to `SearchSuggestion`. */
  renderItem?: (item: T) => React.ReactNode
  getKey?: (item: T) => string
  placeholder?: string
  /** Debounce delay before `onSearch` runs, in ms. */
  debounceMs?: number
  /** Minimum trimmed query length before searching. */
  minLength?: number
  emptyMessage?: string
  loadingMessage?: string
  disabled?: boolean
  className?: string
}

export function UserSearch<T extends SearchSuggestionData = SearchSuggestionData>({
  onSearch,
  onSelect,
  renderItem,
  getKey = item => item.id,
  placeholder = 'Buscar usuario...',
  debounceMs = 350,
  minLength = 2,
  emptyMessage = 'Sin resultados.',
  loadingMessage = 'Buscando...',
  disabled,
  className,
}: UserSearchProps<T>) {
  const [query, setQuery] = React.useState('')
  const [results, setResults] = React.useState<T[]>([])
  const [loading, setLoading] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const requestId = React.useRef(0)

  React.useEffect(() => {
    const trimmed = query.trim()

    if (trimmed.length < minLength) {
      requestId.current++
      setResults([])
      setLoading(false)
      setOpen(false)
      return
    }

    setLoading(true)
    setOpen(true)
    const thisRequest = ++requestId.current

    const timer = setTimeout(async () => {
      const found = await onSearch(trimmed)
      if (thisRequest === requestId.current) {
        setResults(found)
        setLoading(false)
      }
    }, debounceMs)

    return () => clearTimeout(timer)
  }, [query, minLength, debounceMs, onSearch])

  function handleSelect(item: T) {
    onSelect(item)
    setOpen(false)
    setQuery('')
    setResults([])
  }

  return (
    <CommandPrimitive shouldFilter={false} className="w-full overflow-visible rounded-none bg-transparent shadow-none">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverAnchor asChild>
          <div className={cn('relative', className)}>
            <span className="pointer-events-none absolute left-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Search className="size-4" />
            </span>
            <CommandPrimitive.Input
              value={query}
              onValueChange={setQuery}
              placeholder={placeholder}
              disabled={disabled}
              className={cn(
                'h-11 w-full rounded-full border border-input bg-background pl-11 pr-4 text-sm shadow-sm outline-none',
                'placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
                'disabled:cursor-not-allowed disabled:opacity-50'
              )}
            />
          </div>
        </PopoverAnchor>
        <PopoverContent
          align="start"
          onOpenAutoFocus={e => e.preventDefault()}
          className="w-[--radix-popover-trigger-width] p-0"
        >
          <CommandList>
            {loading ? (
              <CommandEmpty className="flex items-center justify-center gap-2 text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                {loadingMessage}
              </CommandEmpty>
            ) : results.length === 0 ? (
              <CommandEmpty>{emptyMessage}</CommandEmpty>
            ) : (
              <CommandGroup>
                {results.map(item => (
                  <CommandItem key={getKey(item)} value={getKey(item)} onSelect={() => handleSelect(item)}>
                    {renderItem ? renderItem(item) : <SearchSuggestion suggestion={item} />}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </PopoverContent>
      </Popover>
    </CommandPrimitive>
  )
}
