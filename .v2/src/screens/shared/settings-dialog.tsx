import { BookOpenTextIcon, SparkleIcon, UserIcon } from '@phosphor-icons/react';
import { useRef, useState } from 'react';

import { Avatar, AvatarFallback } from '@/components/fluent/avatar';
import { Button } from '@/components/fluent/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/fluent/dialog';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/fluent/field';
import { Input } from '@/components/fluent/input';
import { Switch } from '@/components/fluent/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/fluent/tabs';
import { toast } from '@/components/fluent/toaster';

/**
 * Settings dialog with a vertical section menu on the start side and the section's content on
 * the end side. The registry has no vertical-tabs dialog yet, so this restyles the kit's Dialog
 * and Tabs here instead of editing kit files. If the pattern sticks, it should become a registry
 * component.
 */

export interface SettingsUser {
  initials: string;
  email: string;
  displayName: string;
  firstName: string;
  lastName: string;
  role: string;
}

type Section = 'profile' | 'display' | 'ai';

const sections: { value: Section; label: string; icon: typeof UserIcon }[] = [
  { value: 'profile', label: 'Profile', icon: UserIcon },
  { value: 'display', label: 'Display', icon: BookOpenTextIcon },
  { value: 'ai', label: 'AI suggestions', icon: SparkleIcon },
];

// ── Profile ──

type ProfileDraft = Pick<SettingsUser, 'displayName' | 'firstName' | 'lastName'>;

function ProfileSection({
  user,
  saved,
  onSave,
}: {
  user: SettingsUser;
  saved: ProfileDraft;
  onSave: (profile: ProfileDraft) => void;
}) {
  const [draft, setDraft] = useState<ProfileDraft>(saved);

  const nameMissing = draft.displayName.trim() === '';
  const dirty =
    draft.displayName !== saved.displayName ||
    draft.firstName !== saved.firstName ||
    draft.lastName !== saved.lastName;

  const set = (key: keyof ProfileDraft) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setDraft(current => ({ ...current, [key]: event.target.value }));

  return (
    <form
      className='flex flex-col gap-6'
      onSubmit={event => {
        event.preventDefault();
        if (nameMissing) return;
        onSave(draft);
        toast.success('Profile saved');
      }}
    >
      <div className='flex items-center gap-3'>
        <Avatar size='lg'>
          <AvatarFallback>{user.initials}</AvatarFallback>
        </Avatar>
        <div className='flex min-w-0 flex-col'>
          <span className='truncate text-label'>{saved.displayName}</span>
          <span className='truncate text-body-sm text-fg-secondary'>{user.role}</span>
        </div>
      </div>

      <Field>
        <FieldLabel>Email</FieldLabel>
        <Input disabled type='email' value={user.email} />
        <FieldDescription>Your sign-in email. Ask an administrator to change it.</FieldDescription>
      </Field>

      <Field invalid={nameMissing}>
        <FieldLabel>Display name</FieldLabel>
        <Input onChange={set('displayName')} required value={draft.displayName} />
        <FieldDescription>Shown to your team on assignments and comments.</FieldDescription>
        <FieldError>Enter a display name.</FieldError>
      </Field>

      <div className='grid gap-6 sm:grid-cols-2'>
        <Field>
          <FieldLabel>First name</FieldLabel>
          <Input autoComplete='given-name' onChange={set('firstName')} value={draft.firstName} />
        </Field>
        <Field>
          <FieldLabel>Last name</FieldLabel>
          <Input autoComplete='family-name' onChange={set('lastName')} value={draft.lastName} />
        </Field>
      </div>

      <Field>
        <FieldLabel>Role</FieldLabel>
        <Input disabled value={user.role} />
        <FieldDescription>Set by your organization&apos;s administrator.</FieldDescription>
      </Field>

      <div className='flex justify-end gap-2'>
        <Button disabled={!dirty} onClick={() => setDraft(saved)} type='button' variant='ghost'>
          Cancel
        </Button>
        <Button disabled={!dirty || nameMissing} type='submit'>
          Save
        </Button>
      </div>
    </form>
  );
}

// ── Display ──

type ScriptureDisplay = 'verse' | 'pericope' | 'chapter';

const scriptureDisplays: { value: ScriptureDisplay; label: string; description: string }[] = [
  { value: 'verse', label: 'Verse', description: 'Show one verse at a time.' },
  {
    value: 'pericope',
    label: 'Pericope',
    description: 'Show a section of related verses together.',
  },
  // V1 has Verse and Pericope only; Chapter still needs a definition before it's ticketed.
  { value: 'chapter', label: 'Chapter', description: 'Show the whole chapter at once.' },
];

function DisplaySection({
  display,
  setDisplay,
}: {
  display: ScriptureDisplay;
  setDisplay: (display: ScriptureDisplay) => void;
}) {
  const current = scriptureDisplays.find(option => option.value === display)!;
  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-col gap-1.5'>
        <span className='text-label' id='scripture-display-label'>
          Scripture display
        </span>
        <span className='text-body-sm text-fg-secondary'>
          How scripture appears while you draft and review.
        </span>
      </div>
      {/* The kit's segmented tabs: "two to four view modes of the same data" */}
      <Tabs
        onValueChange={value => setDisplay(value as ScriptureDisplay)}
        value={display}
        variant='segmented'
      >
        <TabsList aria-labelledby='scripture-display-label'>
          {scriptureDisplays.map(option => (
            <TabsTrigger key={option.value} value={option.value}>
              {option.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <p className='text-body-sm text-fg-secondary'>{current.description}</p>
    </div>
  );
}

// ── AI suggestions ──

function AiSection({
  enabled,
  setEnabled,
}: {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
}) {
  return (
    <div className='flex flex-col gap-6'>
      <Field className='flex-row items-start justify-between gap-6'>
        <div className='flex flex-col gap-1.5'>
          <FieldLabel>AI translation suggestions</FieldLabel>
          <FieldDescription>Suggest a draft for each new verse as you translate.</FieldDescription>
        </div>
        <Switch
          checked={enabled}
          className='mt-0.5'
          onCheckedChange={checked => {
            setEnabled(checked);
            toast.success(checked ? 'AI suggestions on' : 'AI suggestions off');
          }}
        />
      </Field>

      <div className='flex flex-col gap-3 rounded-box bg-surface-default p-4 text-body-sm text-fg-secondary'>
        <p className='text-overline text-fg-secondary'>How suggestions work</p>
        <p>
          Suggestions start once a project has at least 500 drafted verses. After that, a suggestion
          appears for each new verse.
        </p>
        <p>
          This feature is still in development, so check each suggestion and adjust it as needed.
          Suggestions send data to an external AI model; read the privacy policy before turning
          them on.
        </p>
        <p>
          Turning suggestions off doesn&apos;t affect the AI Assistant, which uses only passage
          references and never reads your draft text.
        </p>
      </div>

      <p className='text-body-sm text-fg-secondary'>
        See the{' '}
        <a className='underline hover:text-fg-primary' href='#/' onClick={e => e.preventDefault()}>
          Privacy Policy
        </a>{' '}
        and{' '}
        <a className='underline hover:text-fg-primary' href='#/' onClick={e => e.preventDefault()}>
          Terms of Use
        </a>{' '}
        for more information.
      </p>
    </div>
  );
}

// ── Dialog ──

export function SettingsDialog({
  open,
  onOpenChange,
  user,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: SettingsUser;
}) {
  // Kept here, outside the dialog content, so values survive switching sections and reopening.
  const [section, setSection] = useState<Section>('profile');
  const [profile, setProfile] = useState<ProfileDraft>({
    displayName: user.displayName,
    firstName: user.firstName,
    lastName: user.lastName,
  });
  const [aiEnabled, setAiEnabled] = useState(true);
  const [display, setDisplay] = useState<ScriptureDisplay>('verse');
  const current = sections.find(s => s.value === section)!;
  const panelRef = useRef<HTMLDivElement>(null);

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent
        // Focus the panel itself on open instead of the first tab, so the selected tab doesn't
        // open with a keyboard focus ring. Tab still moves straight into the section menu.
        onOpenAutoFocus={event => {
          event.preventDefault();
          panelRef.current?.focus();
        }}
        ref={panelRef}
        className='h-[min(40rem,calc(100dvh-2rem))] max-w-3xl gap-0 overflow-hidden p-0'
        closeLabel='Close settings'
      >
        <Tabs
          className='h-full min-h-0 flex-col gap-0 sm:flex-row'
          onValueChange={value => setSection(value as Section)}
          orientation='vertical'
          value={section}
        >
          {/* Section menu: a column on the start side, a scrolling row on narrow screens */}
          <div className='flex shrink-0 flex-col gap-3 border-b border-border-subtle bg-surface-default p-4 sm:w-56 sm:border-e sm:border-b-0'>
            <DialogTitle className='px-3 pt-1'>Settings</DialogTitle>
            <DialogDescription className='sr-only'>
              Your profile and app preferences.
            </DialogDescription>
            {/* Padding gives the focus ring room; a scrolling list would otherwise clip it. */}
            <TabsList className='-m-1 gap-1 overflow-x-auto border-b-0 p-1 sm:flex-col sm:items-stretch sm:overflow-visible'>
              {sections.map(({ value, label, icon: Icon }) => (
                <TabsTrigger
                  className='mb-0 h-9 justify-start rounded-control border-b-0 px-3 hover:bg-surface-sunken data-[state=active]:bg-surface-highlight data-[state=active]:shadow-raised'
                  key={value}
                  value={value}
                >
                  <Icon />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {/* Section content */}
          <div className='flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto p-6 sm:p-8'>
            <h3 className='mb-6 pe-8 text-title'>{current.label}</h3>
            <TabsContent value='profile'>
              <ProfileSection onSave={setProfile} saved={profile} user={user} />
            </TabsContent>
            <TabsContent value='display'>
              <DisplaySection display={display} setDisplay={setDisplay} />
            </TabsContent>
            <TabsContent value='ai'>
              <AiSection enabled={aiEnabled} setEnabled={setAiEnabled} />
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
