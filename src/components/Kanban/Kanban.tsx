'use client'

import type {
  Announcements,
  DndContextProps,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
} from '@dnd-kit/core'
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { arrayMove, SortableContext, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  createContext,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  useContext,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import tunnel from 'tunnel-rat'
import { ChevronsUpDown, Trash2, X as XIcon } from 'lucide-react'
import { Card } from '../ui/card'
import { ScrollArea, ScrollBar } from '../ui/scroll-area'
import { Button } from '../ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { cn } from '../../lib/utils'

const t = tunnel()

export type { DragEndEvent } from '@dnd-kit/core'

export type KanbanAccent = 'slate' | 'amber' | 'blue' | 'green' | 'violet' | 'rose' | 'primary'

const KANBAN_ACCENTS: Record<KanbanAccent, { border: string; header: string; badge: string }> = {
  slate:   { border: 'border-slate-200',   header: 'bg-slate-50 text-slate-500',    badge: 'bg-slate-300 text-slate-700' },
  amber:   { border: 'border-amber-200',   header: 'bg-amber-50 text-amber-600',    badge: 'bg-amber-300 text-amber-800' },
  blue:    { border: 'border-blue-200',    header: 'bg-blue-50 text-blue-600',      badge: 'bg-blue-300 text-blue-800' },
  green:   { border: 'border-green-200',   header: 'bg-green-50 text-green-600',    badge: 'bg-green-300 text-green-800' },
  violet:  { border: 'border-violet-200',  header: 'bg-violet-50 text-violet-600',  badge: 'bg-violet-300 text-violet-800' },
  rose:    { border: 'border-rose-200',    header: 'bg-rose-50 text-rose-600',      badge: 'bg-rose-300 text-rose-800' },
  primary: { border: 'border-primary/20',  header: 'bg-primary/5 text-primary',     badge: 'bg-primary/70 text-white' },
}

type KanbanItemProps = {
  id: string
  name: string
  column: string
} & Record<string, unknown>

type KanbanColumnProps = {
  id: string
  name: string
} & Record<string, unknown>

type KanbanContextProps<
  T extends KanbanItemProps = KanbanItemProps,
  C extends KanbanColumnProps = KanbanColumnProps,
> = {
  columns: C[]
  data: T[]
  activeCardId: string | null
}

const KanbanContext = createContext<KanbanContextProps>({
  columns: [],
  data: [],
  activeCardId: null,
})

export type KanbanBoardProps = {
  id: string
  children: ReactNode
  className?: string
  /** Optional curated accent color for this column's border. Neutral gray by default. */
  accent?: KanbanAccent
}

export const KanbanBoard = ({ id, children, className, accent }: KanbanBoardProps) => {
  const { isOver, setNodeRef } = useDroppable({ id })

  return (
    <div
      className={cn(
        'flex size-full min-h-40 flex-col divide-y overflow-hidden rounded-lg border bg-muted/40 text-xs shadow-sm ring-2 transition-all',
        accent ? KANBAN_ACCENTS[accent].border : 'border-border divide-border',
        isOver ? 'ring-primary' : 'ring-transparent',
        className
      )}
      ref={setNodeRef}
    >
      {children}
    </div>
  )
}

export type KanbanCardProps<T extends KanbanItemProps = KanbanItemProps> = T & {
  children?: ReactNode
  className?: string
  onClick?: (event: MouseEvent<HTMLDivElement>) => void
  /** Optional curated accent color for this card's border — usually matches its column. Neutral gray by default. */
  accent?: KanbanAccent
  /** When provided, shows a trash icon on hover to remove this card. */
  onRemove?: () => void
}

export const KanbanCard = <T extends KanbanItemProps = KanbanItemProps>({
  id,
  name,
  children,
  className,
  onClick,
  accent,
  onRemove,
}: KanbanCardProps<T>) => {
  const { attributes, listeners, setNodeRef, transition, transform, isDragging } = useSortable({ id })
  const { activeCardId } = useContext(KanbanContext) as KanbanContextProps

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  }

  return (
    <>
      <div style={style} {...listeners} {...attributes} ref={setNodeRef}>
        <Card
          onClick={onClick}
          className={cn(
            'group relative cursor-grab gap-4 rounded-md border p-3 text-foreground shadow-sm transition-colors hover:border-foreground/30',
            accent ? KANBAN_ACCENTS[accent].border : 'border-border',
            isDragging && 'pointer-events-none cursor-grabbing opacity-30',
            className
          )}
        >
          {onRemove && (
            <button
              type="button"
              aria-label="Eliminar"
              className="absolute top-2 right-2 rounded-md p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
              onClick={(event) => {
                event.stopPropagation()
                onRemove()
              }}
            >
              <Trash2 className="size-3.5" />
            </button>
          )}
          {children ?? <p className="m-0 font-medium text-sm">{name}</p>}
        </Card>
      </div>
      {activeCardId === id && (
        <t.In>
          <Card
            className={cn(
              'cursor-grab gap-4 rounded-md border p-3 text-foreground shadow-md ring-2 ring-primary',
              accent ? KANBAN_ACCENTS[accent].border : 'border-border',
              isDragging && 'cursor-grabbing',
              className
            )}
          >
            {children ?? <p className="m-0 font-medium text-sm">{name}</p>}
          </Card>
        </t.In>
      )}
    </>
  )
}

export type KanbanCardsProps<T extends KanbanItemProps = KanbanItemProps> = Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'id'
> & {
  children: (item: T) => ReactNode
  id: string
}

export const KanbanCards = <T extends KanbanItemProps = KanbanItemProps>({
  children,
  className,
  ...props
}: KanbanCardsProps<T>) => {
  const { data } = useContext(KanbanContext) as KanbanContextProps<T>
  const filteredData = data.filter((item) => item.column === props.id)
  const items = filteredData.map((item) => item.id)

  return (
    <ScrollArea className="overflow-hidden">
      <SortableContext items={items}>
        <div className={cn('flex flex-grow flex-col gap-2 p-2', className)} {...props}>
          {filteredData.map(children)}
        </div>
      </SortableContext>
      <ScrollBar orientation="vertical" />
    </ScrollArea>
  )
}

export type KanbanHeaderProps = HTMLAttributes<HTMLDivElement> & {
  /** Optional count badge rendered at the end of the header, e.g. the number of visible cards. */
  count?: number
  /** Override the count badge's colors. Defaults to a plain muted number, or a colored pill when `accent` is set. */
  badgeClassName?: string
  /** Optional curated accent color for this column's header. Plain/neutral by default. */
  accent?: KanbanAccent
}

export const KanbanHeader = ({ className, count, badgeClassName, accent, children, ...props }: KanbanHeaderProps) => (
  <div
    className={cn(
      'flex items-center justify-between gap-2 p-2 font-semibold text-sm text-foreground',
      accent && KANBAN_ACCENTS[accent].header,
      className
    )}
    {...props}
  >
    <span className="truncate">{children}</span>
    {count !== undefined && (
      <span
        className={cn(
          'shrink-0 text-[10px] font-medium',
          accent ? cn('rounded-full px-1.5 py-0.5', KANBAN_ACCENTS[accent].badge) : 'text-muted-foreground',
          badgeClassName
        )}
      >
        {count}
      </span>
    )}
  </div>
)

export interface KanbanFilterOption {
  value: string
  label: string
}

export interface KanbanFilterProps {
  /** Shown as the trigger placeholder when no option is selected. */
  label: string
  options: KanbanFilterOption[]
  value?: string | null
  onChange: (value: string | null) => void
  className?: string
}

export const KanbanFilter = ({ label, options, value, onChange, className }: KanbanFilterProps) => {
  const [open, setOpen] = useState(false)
  const selected = value ? options.find((o) => o.value === value) : null

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn('justify-between gap-2 font-normal', !selected && 'text-muted-foreground', className)}
        >
          <span className="truncate">{selected?.label ?? label}</span>
          {selected ? (
            <XIcon
              className="size-3.5 shrink-0 opacity-60 hover:opacity-100"
              onClick={(event) => {
                event.stopPropagation()
                onChange(null)
              }}
            />
          ) : (
            <ChevronsUpDown className="size-3.5 shrink-0 opacity-50" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-48 p-1" align="start">
        <div className="flex flex-col gap-0.5">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              className={cn(
                'flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent',
                value === option.value && 'bg-accent'
              )}
              onClick={() => {
                onChange(option.value === value ? null : option.value)
                setOpen(false)
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export type KanbanToolbarProps = HTMLAttributes<HTMLDivElement>

export const KanbanToolbar = ({ className, ...props }: KanbanToolbarProps) => (
  <div className={cn('flex flex-wrap items-center gap-2', className)} {...props} />
)

export type KanbanProviderProps<
  T extends KanbanItemProps = KanbanItemProps,
  C extends KanbanColumnProps = KanbanColumnProps,
> = Omit<DndContextProps, 'children'> & {
  children: (column: C) => ReactNode
  className?: string
  columns: C[]
  data: T[]
  onDataChange?: (data: T[]) => void
  onDragStart?: (event: DragStartEvent) => void
  onDragEnd?: (event: DragEndEvent) => void
  onDragOver?: (event: DragOverEvent) => void
}

export const KanbanProvider = <
  T extends KanbanItemProps = KanbanItemProps,
  C extends KanbanColumnProps = KanbanColumnProps,
>({
  children,
  onDragStart,
  onDragEnd,
  onDragOver,
  className,
  columns,
  data,
  onDataChange,
  ...props
}: KanbanProviderProps<T, C>) => {
  const [activeCardId, setActiveCardId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor)
  )

  const handleDragStart = (event: DragStartEvent) => {
    const card = data.find((item) => item.id === event.active.id)
    if (card) {
      setActiveCardId(event.active.id as string)
    }
    onDragStart?.(event)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event

    if (!over) {
      return
    }

    const activeItem = data.find((item) => item.id === active.id)
    const overItem = data.find((item) => item.id === over.id)

    if (!activeItem) {
      return
    }

    const activeColumn = activeItem.column
    const overColumn =
      overItem?.column ||
      columns.find((col) => col.id === over.id)?.id ||
      columns[0]?.id

    if (activeColumn !== overColumn) {
      let newData = [...data]
      const activeIndex = newData.findIndex((item) => item.id === active.id)
      const overIndex = newData.findIndex((item) => item.id === over.id)

      newData[activeIndex].column = overColumn
      newData = arrayMove(newData, activeIndex, overIndex)

      onDataChange?.(newData)
    }

    onDragOver?.(event)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveCardId(null)

    onDragEnd?.(event)

    const { active, over } = event

    if (!over || active.id === over.id) {
      return
    }

    let newData = [...data]

    const oldIndex = newData.findIndex((item) => item.id === active.id)
    const newIndex = newData.findIndex((item) => item.id === over.id)

    newData = arrayMove(newData, oldIndex, newIndex)

    onDataChange?.(newData)
  }

  const announcements: Announcements = {
    onDragStart({ active }) {
      const { name, column } = data.find((item) => item.id === active.id) ?? {}
      return `Picked up the card "${name}" from the "${column}" column`
    },
    onDragOver({ active, over }) {
      const { name } = data.find((item) => item.id === active.id) ?? {}
      const newColumn = columns.find((column) => column.id === over?.id)?.name
      return `Dragged the card "${name}" over the "${newColumn}" column`
    },
    onDragEnd({ active, over }) {
      const { name } = data.find((item) => item.id === active.id) ?? {}
      const newColumn = columns.find((column) => column.id === over?.id)?.name
      return `Dropped the card "${name}" into the "${newColumn}" column`
    },
    onDragCancel({ active }) {
      const { name } = data.find((item) => item.id === active.id) ?? {}
      return `Cancelled dragging the card "${name}"`
    },
  }

  return (
    <KanbanContext.Provider value={{ columns, data, activeCardId }}>
      <DndContext
        accessibility={{ announcements }}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragStart={handleDragStart}
        sensors={sensors}
        {...props}
      >
        <div className={cn('grid size-full auto-cols-fr grid-flow-col gap-4', className)}>
          {columns.map((column) => children(column))}
        </div>
        {typeof window !== 'undefined' &&
          createPortal(
            <DragOverlay>
              <t.Out />
            </DragOverlay>,
            document.body
          )}
      </DndContext>
    </KanbanContext.Provider>
  )
}
