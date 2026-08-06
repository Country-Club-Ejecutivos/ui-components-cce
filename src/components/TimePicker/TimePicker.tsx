'use client'

import * as React from 'react'
import { ClockIcon } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Button } from '../ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'

export interface TimePickerProps {
  /** Time value in 24h "HH:mm" format */
  value?: string
  onChange: (value: string | undefined) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  /** Minute increment shown in the picker. Default 5. */
  minuteStep?: number
}

const pad = (n: number) => String(n).padStart(2, '0')

export function TimePicker({
  value,
  onChange,
  placeholder = 'Elegir hora',
  disabled,
  className,
  minuteStep = 5,
}: TimePickerProps) {
  const [open, setOpen] = React.useState(false)

  const [hour, minute] = value ? value.split(':') : [undefined, undefined]

  const hours = React.useMemo(() => Array.from({ length: 24 }, (_, i) => pad(i)), [])
  const minutes = React.useMemo(
    () => Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => pad(i * minuteStep)),
    [minuteStep]
  )

  const setHour = (h: string) => onChange(`${h}:${minute ?? '00'}`)
  const setMinute = (m: string) => onChange(`${hour ?? '00'}:${m}`)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className={cn('w-full justify-start font-normal', !value && 'text-muted-foreground', className)}
        >
          <ClockIcon className="size-4" />
          {value ?? placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="flex w-auto items-center gap-2 p-2" align="start">
        <Select value={hour} onValueChange={setHour}>
          <SelectTrigger className="w-[4.5rem]">
            <SelectValue placeholder="--" />
          </SelectTrigger>
          <SelectContent>
            {hours.map((h) => (
              <SelectItem key={h} value={h}>{h}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-muted-foreground">:</span>
        <Select value={minute} onValueChange={setMinute}>
          <SelectTrigger className="w-[4.5rem]">
            <SelectValue placeholder="--" />
          </SelectTrigger>
          <SelectContent>
            {minutes.map((m) => (
              <SelectItem key={m} value={m}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </PopoverContent>
    </Popover>
  )
}
