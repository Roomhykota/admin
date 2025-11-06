'use client';

import { format, parseISO } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';

import React from 'react';
import { Control } from 'react-hook-form';

interface DatePickerProps extends React.HTMLAttributes<HTMLDivElement> {
  control: Control<any>;
  name: string;
  label: string;
  placeholder?: string;
  dateDisable?: 'previous' | 'future' | 'none';
}

const DatePicker = React.forwardRef<HTMLDivElement, DatePickerProps>(
  (
    { control, name, label, placeholder, dateDisable = 'none', ...props },
    ref
  ) => {
    const [isOpen, setIsOpen] = React.useState(false);

    return (
      <FormField
        control={control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <FormLabel>{label}</FormLabel>
            <Popover open={isOpen} onOpenChange={setIsOpen}>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant={'outline'}
                    className={cn(
                      'w-full pl-3 text-left font-normal hover:bg-transparent',
                      'data-[state=open]:ring-1 data-[state=open]:ring-ring',
                      !field.value && 'text-muted-foreground',
                      props.className
                    )}
                  >
                    {field.value ? (
                      format(field.value, 'PP')
                    ) : (
                      <span>{placeholder}</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent
                ref={ref}
                className="w-auto p-0"
                align="start"
                style={props.style}
              >
                <Calendar
                  mode="single"
                  selected={field.value}
                  onSelect={(date) => {
                    if (date) {
                      field.onChange(parseISO(date.toISOString()));
                      setIsOpen(false);
                    }
                  }}
                  disabled={(date) =>
                    dateDisable === 'none'
                      ? false
                      : dateDisable === 'previous'
                      ? date <= new Date()
                      : date >= new Date()
                  }
                  initialFocus
                />
              </PopoverContent>
            </Popover>

            <FormMessage />
          </FormItem>
        )}
      />
    );
  }
);

DatePicker.displayName = 'DatePicker';

export default DatePicker;
