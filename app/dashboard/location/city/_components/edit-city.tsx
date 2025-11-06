'use client';

import * as React from 'react';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from '@/components/ui/form';
import { Modal } from '@/components/ui/modal';
import axiosInstance from '@/lib/axios';
import { Switch } from '@/components/ui/switch';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { regionOptions } from '@/constants/data';
import { ChevronsUpDown, Check } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  name: z.string().min(1, 'City name is required.'),
  id: z.string(),
  showInHome: z.boolean().optional(),
  image: z.any().optional(),
  image2: z.any().optional(),
  state: z.string().min(1, 'State is required.')
});

type FormValues = z.infer<typeof formSchema>;

// Custom State Dropdown Component
function StateDropdown({ value, onChange, options }: { value: string; onChange: (value: string) => void; options: any[] }) {
  const [open, setOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState('');

  const selectedOption = React.useMemo(() => {
    return options.find((option) => option.value === value);
  }, [value, options]);

  const filteredOptions = React.useMemo(() => {
    if (!searchValue) return options;
    return options.filter((option) => option.label.toLowerCase().includes(searchValue.toLowerCase()));
  }, [options, searchValue]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open} className="w-full justify-between font-normal shadow-none hover:bg-background data-[state=open]:border-primary">
          {selectedOption ? <span className="truncate capitalize">{selectedOption.label}</span> : <span className="text-muted-foreground">Select state...</span>}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0" style={{ width: 'var(--radix-popper-anchor-width, 100%)' }}>
        <Command>
          <CommandInput placeholder="Search states..." value={searchValue} onValueChange={setSearchValue} />
          <CommandList>
            <CommandEmpty>No states found.</CommandEmpty>
            <CommandGroup
              className="scrollbar-visible max-h-[200px] overflow-y-auto"
              onWheel={(e) => {
                e.stopPropagation();
                const target = e.currentTarget;
                target.scrollTop += e.deltaY * 0.1;
              }}
            >
              {filteredOptions.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  onSelect={() => {
                    onChange(option.value);
                    setOpen(false);
                    setSearchValue('');
                  }}
                  className="w-full cursor-pointer capitalize"
                >
                  <Check className={cn('mr-2 h-4 w-4', option.value === value ? 'opacity-100' : 'opacity-0')} />
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

interface UpdateCityModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  data: {
    id: string;
    name: string;
    showInHome?: boolean;
    state?: string;
  };
}

export const UpdateCityModal = ({ open, setOpen, data }: UpdateCityModalProps) => {
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: data?.name,
      id: data?.id,
      showInHome: data?.showInHome || false,
      image: undefined,
      image2: undefined,
      state: data?.state || ''
    }
  });

  const { mutate } = useMutation({
    mutationKey: ['cities'],
    mutationFn: async (values: FormValues) => {
      const formData = new FormData();
      formData.append('id', values.id);
      formData.append('name', values.name.trim());
      formData.append('type', 'CITY');
      formData.append('showInHome', values.showInHome?.toString() || 'false');
      formData.append('state', values.state);
      if (values.image) {
        formData.append('image', values.image);
      }
      if (values.image2) {
        formData.append('image2', values.image2);
      }
      const { data } = await axiosInstance.patch('/location', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['cities']
      });
      setOpen(false);
      toast.success('City updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Something went wrong!');
    }
  });

  return (
    <Modal title="Update City" description="" isOpen={open} onClose={() => setOpen(false)}>
      <div className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit((values) => mutate(values))} className="space-y-6">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-12 items-center gap-4">
                    <FormLabel className="col-span-4">City Name</FormLabel>
                    <div className="col-span-8 space-y-2">
                      <FormControl>
                        <Input placeholder="Enter city name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem className="space-y-0">
                    <div className="grid grid-cols-12 items-center gap-4">
                      <FormLabel className="col-span-4">Image</FormLabel>
                      <div className="col-span-8">
                        <FormControl>
                          <Input
                            type="file"
                            accept="image/*"
                            className="cursor-pointer"
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              const file = e.target.files?.[0];
                              field.onChange(file);
                            }}
                          />
                        </FormControl>
                      </div>
                    </div>
                    <FormDescription className="text-xs">The image should be a SVG artwork.</FormDescription>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="image2"
                render={({ field }) => (
                  <FormItem className="space-y-0">
                    <div className="grid grid-cols-12 items-center gap-4">
                      <FormLabel className="col-span-4">Image</FormLabel>
                      <div className="col-span-8">
                        <FormControl>
                          <Input
                            type="file"
                            accept="image/*"
                            className="cursor-pointer"
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              const file = e.target.files?.[0];
                              field.onChange(file);
                            }}
                          />
                        </FormControl>
                      </div>
                    </div>
                    <FormDescription className="text-xs">The image should be a PNG image.</FormDescription>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-12 items-center gap-4">
                    <FormLabel className="col-span-4">State</FormLabel>
                    <div className="col-span-8">
                      {Array.isArray(regionOptions) ? (
                        <StateDropdown value={field.value} onChange={field.onChange} options={regionOptions} />
                      ) : (
                        <div className="text-sm text-muted-foreground">No states available</div>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="showInHome"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-12 items-center gap-4">
                    <FormLabel className="col-span-4">Show in Home</FormLabel>
                    <div className="col-span-8">
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </div>
                  </FormItem>
                )}
              />
            </div>
            <div className="flex items-center gap-4 pt-4">
              <Button type="submit" className="bg-emerald-500 px-8 text-white hover:bg-emerald-600">
                Save Changes
              </Button>
              <Button variant="outline" type="button" onClick={() => setOpen(false)} className="px-8">
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </Modal>
  );
};
