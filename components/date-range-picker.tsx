'use client';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { addDays, format, parseISO } from 'date-fns';
import * as React from 'react';
import { DateRange } from 'react-day-picker';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from './ui/form';
import { Control } from 'react-hook-form';
import { CalendarIcon } from 'lucide-react';

export function CalendarDateRangePicker({
  className
}: React.HTMLAttributes<HTMLDivElement>) {
  const [date, setDate] = React.useState<DateRange | undefined>({
    from: new Date(2023, 0, 20),
    to: addDays(new Date(2023, 0, 20), 20)
  });

  return (
    <div className={cn('grid gap-2', className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={'outline'}
            className={cn(
              'w-[260px] justify-start text-left font-normal',
              !date && 'text-muted-foreground'
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, 'LLL dd, y')} -{' '}
                  {format(date.to, 'LLL dd, y')}
                </>
              ) : (
                format(date.from, 'LLL dd, y')
              )
            ) : (
              <span>Pick a date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onSelect={setDate}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

interface DatePickerProps extends React.HTMLAttributes<HTMLDivElement> {
  control: Control<any>;
  name: string;
  label?: string;
  placeholder?: string;
}

const DateRangePicker = React.forwardRef<HTMLDivElement, DatePickerProps>(
  ({ control, name, label, placeholder, ...props }, ref) => {
    return (
      <FormField
        control={control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <FormLabel>{label}</FormLabel>
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant={'outline'}
                    className={cn(
                      'w-full  justify-between text-left font-normal',
                      'data-[state=open]:ring-1 data-[state=open]:ring-ring',
                      props.className
                    )}
                  >
                    {field.value?.from ? (
                      field.value.to ? (
                        <>
                          {format(field.value.from, 'LLL dd, y')} -{' '}
                          {format(field.value.to, 'LLL dd, y')}
                        </>
                      ) : (
                        format(field.value.from, 'LLL dd, y')
                      )
                    ) : (
                      <span> {placeholder} </span>
                    )}

                    <CalendarIcon className="h-4 w-4 text-muted-foreground opacity-50" />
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
                  mode="range"
                  defaultMonth={field.value.from || new Date()}
                  selected={field.value}
                  numberOfMonths={2}
                  onSelect={(value) => {
                    if (value) {
                      const fromDate = value.from
                        ? parseISO(value.from.toISOString())
                        : null;
                      const toDate = value.to
                        ? parseISO(value.to.toISOString())
                        : null;

                      field.onChange({ from: fromDate, to: toDate });
                    }
                  }}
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

DateRangePicker.displayName = 'DateRangePicker';

export default DateRangePicker;
