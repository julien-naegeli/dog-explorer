'use client';

import { useState, useCallback, useMemo, memo } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Search, ChevronDown, X } from "lucide-react";

export interface FilterValues {
  search: string;
  size: string;
  exercise: [number, number];
  shedding: [number, number];
  grooming: [number, number];
  trainability: [number, number];
  coat_length: string;
  life_expectancy: [number, number];
}

interface BreedFiltersProps {
  filters: FilterValues;
  onFiltersChange: (filters: FilterValues) => void;
  onReset: () => void;
  isLoading?: boolean;
}

const sizeOptions = [
  { value: 'all', label: 'All Sizes' },
  { value: 'extra-small', label: 'Extra Small' },
  { value: 'small', label: 'Small' },
  { value: 'small-medium', label: 'Small-Medium' },
  { value: 'medium', label: 'Medium' },
  { value: 'medium-large', label: 'Medium-Large' },
  { value: 'large', label: 'Large' },
  { value: 'extra-large', label: 'Extra Large' }
];

const coatOptions = [
  { value: 'all', label: 'All Coat Types' },
  { value: 'short', label: 'Short' },
  { value: 'medium', label: 'Medium' },
  { value: 'long', label: 'Long' }
];

// Memoized SliderDropdown component to prevent unnecessary re-renders
const SliderDropdown = memo(({ 
  id,
  title, 
  value, 
  onChange, 
  min = 1, 
  max = 5, 
  step = 1,
  suffix = "",
  isOpen,
  isDragging,
  setPopoverOpen,
  setSliderDragging,
  formatRange
}: {
  id: string;
  title: string;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  isOpen: boolean;
  isDragging: boolean;
  setPopoverOpen: (id: string, open: boolean) => void;
  setSliderDragging: (id: string, dragging: boolean) => void;
  formatRange: (range: [number, number]) => string;
}) => {
  const isFiltered = value[0] !== min || value[1] !== max;
  
  const handleSliderChange = useCallback((newValue: [number, number]) => {
    onChange(newValue);
  }, [onChange]);

  const handleMouseDown = useCallback(() => {
    setSliderDragging(id, true);
  }, [id, setSliderDragging]);

  const handleMouseUp = useCallback(() => {
    setTimeout(() => setSliderDragging(id, false), 100);
  }, [id, setSliderDragging]);

  const handleValueCommit = useCallback(() => {
    setTimeout(() => setSliderDragging(id, false), 100);
  }, [id, setSliderDragging]);

  const handlePopoverOpenChange = useCallback((open: boolean) => {
    if (!open && isDragging) {
      return;
    }
    setPopoverOpen(id, open);
  }, [id, isDragging, setPopoverOpen]);

  const handleButtonClick = useCallback(() => {
    setPopoverOpen(id, !isOpen);
  }, [id, isOpen, setPopoverOpen]);

  const handleInteractOutside = useCallback((e: Event) => {
    if (isDragging) {
      e.preventDefault();
      return;
    }
    setPopoverOpen(id, false);
  }, [id, isDragging, setPopoverOpen]);

  const handleEscapeKeyDown = useCallback(() => {
    if (!isDragging) {
      setPopoverOpen(id, false);
    }
  }, [id, isDragging, setPopoverOpen]);

  const handleDoneClick = useCallback(() => {
    setPopoverOpen(id, false);
  }, [id, setPopoverOpen]);

  return (
    <Popover 
      open={isOpen} 
      onOpenChange={handlePopoverOpenChange}
    >
      <PopoverTrigger asChild>
        <Button 
          variant={isFiltered ? "default" : "outline"} 
          className="justify-between min-w-[120px]"
          onClick={handleButtonClick}
        >
          {title}: {formatRange(value)}{suffix}
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-64 p-4" 
        onInteractOutside={handleInteractOutside}
        onEscapeKeyDown={handleEscapeKeyDown}
      >
        <div className="space-y-3">
          <div className="text-sm font-medium">{title}</div>
          <div 
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onTouchStart={handleMouseDown}
            onTouchEnd={handleMouseUp}
          >
            <Slider
              value={value}
              onValueChange={handleSliderChange}
              onValueCommit={handleValueCommit}
              min={min}
              max={max}
              step={step}
              className="w-full"
              aria-label={`${title} range selector`}
            />
          </div>
          <div className="text-xs text-muted-foreground flex justify-between">
            <span>{min}</span>
            <span>Current: {formatRange(value)}{suffix}</span>
            <span>{max}</span>
          </div>
          <div className="flex justify-end">
            <Button 
              size="sm" 
              variant="outline" 
              onClick={handleDoneClick}
              className="text-xs h-7"
            >
              Done
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
});

SliderDropdown.displayName = 'SliderDropdown';

export default function BreedFilters({ filters, onFiltersChange, onReset, isLoading }: BreedFiltersProps) {
  const [openPopovers, setOpenPopovers] = useState<Record<string, boolean>>({});
  const [draggingSliders, setDraggingSliders] = useState<Record<string, boolean>>({});

  const updateFilter = useCallback((key: keyof FilterValues, value: string | number[] | undefined) => {
    onFiltersChange({ ...filters, [key]: value });
  }, [filters, onFiltersChange]);

  const setPopoverOpen = useCallback((id: string, open: boolean) => {
    setOpenPopovers(prev => ({ ...prev, [id]: open }));
  }, []);

  const setSliderDragging = useCallback((id: string, dragging: boolean) => {
    setDraggingSliders(prev => ({ ...prev, [id]: dragging }));
  }, []);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.search !== '' ||
      filters.size !== 'all' ||
      filters.coat_length !== 'all' ||
      filters.exercise[0] !== 1 || filters.exercise[1] !== 5 ||
      filters.shedding[0] !== 1 || filters.shedding[1] !== 5 ||
      filters.grooming[0] !== 1 || filters.grooming[1] !== 5 ||
      filters.trainability[0] !== 1 || filters.trainability[1] !== 5 ||
      filters.life_expectancy[0] !== 5 || filters.life_expectancy[1] !== 20
    );
  }, [filters]);

  const formatRange = useCallback((range: [number, number]) => {
    return range[0] === range[1] ? `${range[0]}` : `${range[0]}-${range[1]}`;
  }, []);

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    updateFilter('search', e.target.value);
  }, [updateFilter]);

  const handleSizeChange = useCallback((value: string) => {
    updateFilter('size', value);
  }, [updateFilter]);

  const handleCoatChange = useCallback((value: string) => {
    updateFilter('coat_length', value);
  }, [updateFilter]);



  return (
    <div className="mb-6">
      {/* Single filter row */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* Search Input */}
        <div className="flex items-center gap-2 min-w-[240px] flex-1">
          <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input
            placeholder="Search breeds..."
            value={filters.search}
            onChange={handleSearchChange}
            disabled={isLoading}
            className="border-0 shadow-none focus-visible:ring-0 bg-muted/50"
            aria-label="Search dog breeds by name"
          />
        </div>

        {/* Size Filter */}
        <Select value={filters.size} onValueChange={handleSizeChange}>
          <SelectTrigger 
            className={`w-[120px] ${filters.size !== 'all' ? 'bg-primary text-primary-foreground' : ''}`}
            aria-label="Filter by dog size"
          >
            <SelectValue placeholder="Size" />
          </SelectTrigger>
          <SelectContent>
            {sizeOptions.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Coat Length Filter */}
        <Select value={filters.coat_length} onValueChange={handleCoatChange}>
          <SelectTrigger 
            className={`w-[120px] ${filters.coat_length !== 'all' ? 'bg-primary text-primary-foreground' : ''}`}
            aria-label="Filter by coat length"
          >
            <SelectValue placeholder="Coat" />
          </SelectTrigger>
          <SelectContent>
            {coatOptions.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Exercise Level */}
        <SliderDropdown
          id="exercise"
          title="Exercise"
          value={filters.exercise}
          onChange={(value) => updateFilter('exercise', value)}
          min={1}
          max={5}
          isOpen={openPopovers.exercise || false}
          isDragging={draggingSliders.exercise || false}
          setPopoverOpen={setPopoverOpen}
          setSliderDragging={setSliderDragging}
          formatRange={formatRange}
        />

        {/* Shedding Level */}
        <SliderDropdown
          id="shedding"
          title="Shedding"
          value={filters.shedding}
          onChange={(value) => updateFilter('shedding', value)}
          min={1}
          max={5}
          isOpen={openPopovers.shedding || false}
          isDragging={draggingSliders.shedding || false}
          setPopoverOpen={setPopoverOpen}
          setSliderDragging={setSliderDragging}
          formatRange={formatRange}
        />

        {/* Grooming Needs */}
        <SliderDropdown
          id="grooming"
          title="Grooming"
          value={filters.grooming}
          onChange={(value) => updateFilter('grooming', value)}
          min={1}
          max={5}
          isOpen={openPopovers.grooming || false}
          isDragging={draggingSliders.grooming || false}
          setPopoverOpen={setPopoverOpen}
          setSliderDragging={setSliderDragging}
          formatRange={formatRange}
        />

        {/* Trainability */}
        <SliderDropdown
          id="trainability"
          title="Trainability"
          value={filters.trainability}
          onChange={(value) => updateFilter('trainability', value)}
          min={1}
          max={5}
          isOpen={openPopovers.trainability || false}
          isDragging={draggingSliders.trainability || false}
          setPopoverOpen={setPopoverOpen}
          setSliderDragging={setSliderDragging}
          formatRange={formatRange}
        />

        {/* Life Expectancy */}
        <SliderDropdown
          id="lifespan"
          title="Lifespan"
          value={filters.life_expectancy}
          onChange={(value) => updateFilter('life_expectancy', value)}
          min={5}
          max={20}
          suffix=" yrs"
          isOpen={openPopovers.lifespan || false}
          isDragging={draggingSliders.lifespan || false}
          setPopoverOpen={setPopoverOpen}
          setSliderDragging={setSliderDragging}
          formatRange={formatRange}
        />

        {/* Clear Button */}
        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={onReset}
            className="ml-auto"
            aria-label="Clear all filters"
          >
            <X className="h-4 w-4 mr-1" aria-hidden="true" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
