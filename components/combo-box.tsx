'use client';

import * as React from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ChevronsUpDown } from 'lucide-react';
import { ControllerRenderProps, FieldValues } from 'react-hook-form';

export type OptionProps = {
  value: string;
  label: string;
  icon?: React.ReactNode;
};

// Create a type for form-specific props
type FormProps<TFieldValues extends FieldValues> = Pick<ControllerRenderProps<TFieldValues>, 'value' | 'onChange' | 'name' | 'disabled'>;

// Create a type for our custom props
type CustomProps = {
  options: OptionProps[];
  icon?: React.ReactNode;
  placeholder?: string;
  isSearchable?: boolean;
};

// Combine all props and extract div props dynamically
export type ComboBoxProps<TFieldValues extends FieldValues> = FormProps<TFieldValues> & CustomProps & Omit<React.HTMLAttributes<HTMLDivElement>, keyof FormProps<TFieldValues> | keyof CustomProps>;

export const ComboBox = React.forwardRef(
  <TFieldValues extends FieldValues>({ options = [], icon, placeholder, isSearchable = false, value, onChange, ...props }: ComboBoxProps<TFieldValues>, ref: React.Ref<HTMLDivElement>) => {
    const [open, setOpen] = React.useState(false);

    // Ensure options is always an array
    const safeOptions = React.useMemo(() => {
      return Array.isArray(options) ? options : [];
    }, [options]);

    const selectedOption = React.useMemo(() => {
      if (!value || !Array.isArray(safeOptions)) return null;
      return safeOptions.find((item) => item.value === value);
    }, [value, safeOptions]);

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button id={props.id} variant="outline" className={cn('w-full justify-between font-normal shadow-none hover:bg-background', 'data-[state=open]:border-primary', props.className)}>
            {selectedOption ? <span className="truncate capitalize">{selectedOption.label}</span> : <span>{placeholder}</span>}

            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="p-0"
          ref={ref}
          style={{
            ...props.style,
            width: 'var(--radix-popper-anchor-width, 100%)'
          }}
        >
          <OptionList
            onChange={(selectedOption) => {
              onChange(selectedOption);
              setOpen(false);
            }}
            options={safeOptions}
            isSearchable={isSearchable}
          />
        </PopoverContent>
      </Popover>
    );
  }
);

ComboBox.displayName = 'ComboBox';

function OptionList({ onChange, options = [], isSearchable }: { onChange: (selectedOption: string | undefined) => void; options: OptionProps[]; isSearchable?: boolean }) {
  const safeOptions = Array.isArray(options) ? options : [];

  return (
    <Command>
      {isSearchable && <CommandInput placeholder={`Filtering...`} />}
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup
          className="scrollbar-visible max-h-[200px] overflow-y-auto"
          onWheel={(e) => {
            e.stopPropagation();
            const target = e.currentTarget;
            target.scrollTop += e.deltaY * 0.3;
          }}
        >
          {safeOptions.map((item) => (
            <CommandItem
              key={item.value}
              className="w-full cursor-pointer capitalize"
              value={item.value}
              onSelect={(value) => {
                const selectedItem = safeOptions.find((individual) => individual.value === value);
                onChange(selectedItem?.value);
              }}
            >
              {item.icon} {item.label}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
