import { CaretRightIcon, InfoIcon, MagnifyingGlassIcon, PlusIcon } from '@phosphor-icons/react';
import { useState } from 'react';

import { Button } from '@/components/fluent/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/fluent/dialog';
import { Field, FieldLabel } from '@/components/fluent/field';
import { IconButton } from '@/components/fluent/icon-button';
import { Input } from '@/components/fluent/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/fluent/select';
import { toast } from '@/components/fluent/toaster';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/fluent/tooltip';

/**
 * New project dialog: the V1 Create Project fields (title, combined source language / Bible
 * search, target language search, pericope set, connectivity profile) in the V2 design, with
 * pericope set and connectivity tucked into a collapsed More settings row.
 *
 * The registry has no combobox yet, so the two search fields compose Input with an inline
 * result list here. If the pattern sticks, it should become a registry component.
 */

// ── Fake data ──

const sourceBibles = [
  { id: 'bsb', label: 'English (eng)', detail: 'Berean Standard Bible (BSB)' },
  { id: 'kjv', label: 'English (eng)', detail: 'King James Version (KJV)' },
  { id: 'lsg', label: 'French (fra)', detail: 'Louis Segond 1910 (LSG)' },
  { id: 'rvr', label: 'Spanish (spa)', detail: 'Reina Valera 1909 (RVR09)' },
  { id: 'arc', label: 'Portuguese (por)', detail: 'Almeida Revista e Corrigida (ARC)' },
];

const targetLanguages = [
  { id: 'hau', label: 'Hausa (hau)' },
  { id: 'ibo', label: 'Igbo (ibo)' },
  { id: 'kqk', label: 'Kotafon Gbe (kqk)' },
  { id: 'swh', label: 'Swahili (swh)' },
  { id: 'yor', label: 'Yoruba (yor)' },
];

const pericopeSets = [
  { id: 'FCBH', label: 'Faith Comes By Hearing (FCBH)' },
  { id: 'FIA', label: 'Familiarization, Internalization, Articulation (FIA)' },
];

const connectivityProfiles = [
  {
    id: 'none',
    label: 'None',
    description: '',
  },
  {
    id: 'usually',
    label: 'Usually Connected',
    description:
      'Usually Connected: Resources load on demand when chapters open; no download preparation is required.',
  },
  {
    id: 'sometimes',
    label: 'Sometimes Connected',
    description:
      'Sometimes Connected: The app silently caches assigned chapters in the background when WiFi is detected; assigned translators take no action.',
  },
  {
    id: 'rarely',
    label: 'Rarely Connected',
    description:
      'Rarely Connected: The app prompts translators to prepare their device each time WiFi is detected before going offline.',
  },
];

// ── Search field ──

interface SearchOption {
  id: string;
  label: string;
  detail?: string;
}

/** Type to filter, pick a result to fill the field; editing the text clears the pick. */
function SearchField({
  label,
  placeholder,
  options,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  options: SearchOption[];
  value: SearchOption | null;
  onChange: (option: SearchOption | null) => void;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const text = value ? (value.detail ? `${value.detail} · ${value.label}` : value.label) : query;
  const needle = query.trim().toLowerCase();
  const matches = options.filter(option =>
    `${option.label} ${option.detail ?? ''}`.toLowerCase().includes(needle)
  );

  return (
    <Field className='relative'>
      <FieldLabel>{label}</FieldLabel>
      <div className='relative'>
        <MagnifyingGlassIcon className='pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-fg-secondary' />
        <Input
          autoComplete='off'
          className='ps-10'
          placeholder={placeholder}
          value={text}
          onBlur={() => setOpen(false)}
          onChange={event => {
            onChange(null);
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(!value)}
        />
      </div>
      {open && !value ? (
        <ul
          className='absolute inset-x-0 top-full z-10 mt-1 flex max-h-56 flex-col overflow-y-auto rounded-box bg-surface-highlight p-1 shadow-floating'
          role='listbox'
        >
          {matches.length === 0 ? (
            <li className='px-3 py-2 text-body-sm text-fg-secondary'>No matches</li>
          ) : (
            matches.map(option => (
              <li key={option.id}>
                <button
                  className='flex w-full cursor-pointer flex-col items-start rounded-control px-3 py-2 text-start hover:bg-surface-default'
                  type='button'
                  onMouseDown={event => {
                    // Pick before the input's blur closes the list.
                    event.preventDefault();
                    onChange(option);
                    setQuery('');
                    setOpen(false);
                  }}
                >
                  <span className='text-body-sm'>{option.detail ?? option.label}</span>
                  {option.detail ? (
                    <span className='text-meta text-fg-secondary'>{option.label}</span>
                  ) : null}
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </Field>
  );
}

// ── Dialog ──

export function NewProjectDialog() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [source, setSource] = useState<SearchOption | null>(null);
  const [target, setTarget] = useState<SearchOption | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [pericopeSet, setPericopeSet] = useState('FCBH');
  const [connectivity, setConnectivity] = useState('sometimes');

  const ready = title.trim().length > 0 && source !== null && target !== null;
  const connectivityLabel = connectivityProfiles.find(p => p.id === connectivity)?.label;

  // The real dialog clears every field each time it opens.
  function handleOpenChange(next: boolean) {
    if (next) {
      setTitle('');
      setSource(null);
      setTarget(null);
      setMoreOpen(false);
      setPericopeSet('FCBH');
      setConnectivity('sometimes');
    }
    setOpen(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button tone='neutral'>
          <PlusIcon />
          New project
        </Button>
      </DialogTrigger>
      <DialogContent className='max-w-lg' closeLabel='Close'>
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
        </DialogHeader>

        {/* ── Project Fields ── */}
        <div className='flex flex-col gap-5'>
          <Field>
            <FieldLabel>Project title</FieldLabel>
            <Input maxLength={100} value={title} onChange={event => setTitle(event.target.value)} />
          </Field>
          <SearchField
            label='Source language / Bible'
            options={sourceBibles}
            placeholder='Search by language or Bible (e.g. French, LSG, Reina Valera)'
            value={source}
            onChange={setSource}
          />
          <SearchField
            label='Target language'
            options={targetLanguages}
            placeholder='Search by language name or code'
            value={target}
            onChange={setTarget}
          />
        </div>

        {/* ── More Settings ── */}
        <div className='flex flex-col gap-4 border-t border-border-subtle pt-4'>
          <button
            aria-expanded={moreOpen}
            className='flex cursor-pointer flex-wrap items-baseline gap-x-2 gap-y-1 text-start'
            type='button'
            onClick={() => setMoreOpen(value => !value)}
          >
            <CaretRightIcon
              className={`size-4 shrink-0 self-center text-fg-secondary transition-transform rtl:-scale-x-100 ${moreOpen ? 'rotate-90' : ''}`}
            />
            <span className='text-label'>More settings</span>
            <span className='text-body-sm text-fg-secondary'>
              Pericope set: {pericopeSet} · Connectivity: {connectivityLabel}
            </span>
          </button>
          {moreOpen ? (
            <div className='flex flex-col gap-5'>
              <Field>
                <FieldLabel>Pericope set</FieldLabel>
                <Select value={pericopeSet} onValueChange={setPericopeSet}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {pericopeSets.map(set => (
                      <SelectItem key={set.id} value={set.id}>
                        {set.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <div className='flex items-center gap-1'>
                  <FieldLabel>Connectivity profile</FieldLabel>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <IconButton
                        label='More information about Connectivity Profile'
                        size='sm'
                        tooltip={false}
                      >
                        <InfoIcon />
                      </IconButton>
                    </TooltipTrigger>
                    <TooltipContent className='max-w-xs'>
                      <ul className='flex flex-col gap-1'>
                        {connectivityProfiles
                          .filter(profile => profile.description)
                          .map(profile => (
                            <li key={profile.id}>{profile.description}</li>
                          ))}
                      </ul>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Select value={connectivity} onValueChange={setConnectivity}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {connectivityProfiles.map(profile => (
                      <SelectItem key={profile.id} value={profile.id}>
                        {profile.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
          ) : null}
        </div>

        {/* ── Actions ── */}
        <DialogFooter>
          <Button variant='ghost' onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            disabled={!ready}
            onClick={() => {
              toast.success(`Created ${title.trim()}`);
              setOpen(false);
            }}
          >
            Create project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
