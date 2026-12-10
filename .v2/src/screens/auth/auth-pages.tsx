import {
  CheckCircleIcon,
  CircleNotchIcon,
  EnvelopeSimpleIcon,
  EyeIcon,
  EyeSlashIcon,
  LinkBreakIcon,
} from '@phosphor-icons/react';
import * as React from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';

import { FluentScope } from '@/lib/fluent/scope';
import { Button } from '@/components/fluent/button';
import { Field, FieldError, FieldLabel } from '@/components/fluent/field';
import { IconButton } from '@/components/fluent/icon-button';
import { Input } from '@/components/fluent/input';

// ── Auth Pages ──
// V2 mocks for fluent-web #677. Each page has its own route, matching V1's paths:
//   #/login                 sign in (?view=forgot, ?view=check-email)
//   #/reset-password        reset form (?view=validating, ?view=expired, ?view=success)
//   #/accept-invitation     set password (?view=expired, ?view=ready)
// The ?view= links exist so every state can be previewed directly; in the app they are
// in-page states, not separate addresses.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function useView<T extends string>(fallback: T) {
  const [params, setParams] = useSearchParams();
  const view = (params.get('view') as T | null) ?? fallback;
  const setView = (next: T) => setParams(next === fallback ? {} : { view: next });
  return [view, setView] as const;
}

// ── Preview Bar ──
// Mock-only navigation to every auth view; not part of the design.

const previewGroups: { page: string; links: { label: string; to: string }[] }[] = [
  {
    page: 'Sign in',
    links: [
      { label: 'Form', to: '/login' },
      { label: 'Forgot', to: '/login?view=forgot' },
      { label: 'Check email', to: '/login?view=check-email' },
    ],
  },
  {
    page: 'Reset',
    links: [
      { label: 'Form', to: '/reset-password' },
      { label: 'Validating', to: '/reset-password?view=validating' },
      { label: 'Expired', to: '/reset-password?view=expired' },
      { label: 'Success', to: '/reset-password?view=success' },
    ],
  },
  {
    page: 'Invitation',
    links: [
      { label: 'Form', to: '/accept-invitation' },
      { label: 'Expired', to: '/accept-invitation?view=expired' },
      { label: 'Ready', to: '/accept-invitation?view=ready' },
    ],
  },
];

function PreviewBar() {
  const { pathname, search } = useLocation();
  const current = pathname + search;
  return (
    <nav
      aria-label='Mock preview'
      className='flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-dashed border-border-subtle bg-surface-sunken px-4 py-1.5 text-meta text-fg-secondary'
    >
      <span className='text-overline'>Preview</span>
      {previewGroups.map(group => (
        <span className='flex items-center gap-2' key={group.page}>
          <span className='text-fg-primary'>{group.page}:</span>
          {group.links.map(link => (
            <Link
              aria-current={current === link.to ? 'page' : undefined}
              className='hover:text-fg-primary hover:underline aria-[current=page]:text-fg-primary aria-[current=page]:underline'
              key={link.to}
              to={link.to}
            >
              {link.label}
            </Link>
          ))}
        </span>
      ))}
    </nav>
  );
}

// ── Auth Layout ──

function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <FluentScope data-mode='hardware'>
      <div className='flex min-h-dvh flex-col bg-bg-default text-fg-primary'>
        <PreviewBar />
        {/* Room for the language dropdown a later ticket adds. */}
        <header aria-hidden className='h-16' />
        <main className='flex flex-1 items-start justify-center px-4 pb-16 sm:items-center'>
          <div className='w-full max-w-sm rounded-box bg-surface-default p-8'>{children}</div>
        </main>
      </div>
    </FluentScope>
  );
}

function AuthHeading({ title, body, logo = true }: { title: string; body?: React.ReactNode; logo?: boolean }) {
  return (
    <div className='mb-6 flex flex-col items-center gap-2 text-center'>
      {logo && <p className='mb-4 text-title'>fluent</p>}
      <h1 className='text-heading'>{title}</h1>
      {body && <p className='text-body-sm text-fg-secondary'>{body}</p>}
    </div>
  );
}

/** Centered icon, heading, message and actions for the in-between views. */
function StatusView({
  icon,
  title,
  body,
  children,
}: {
  icon: React.ReactNode;
  title?: string;
  body: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className='flex flex-col items-center gap-3 text-center'>
      <span className='text-fg-secondary [&_svg]:size-10'>{icon}</span>
      {title && <h1 className='text-heading'>{title}</h1>}
      <p className='text-body-sm text-fg-secondary'>{body}</p>
      {children && <div className='mt-3 flex w-full flex-col gap-2'>{children}</div>}
    </div>
  );
}

// ── Password Field ──

function PasswordField({
  label,
  placeholder,
  error,
  value,
  onChange,
}: {
  label: string;
  placeholder?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [shown, setShown] = React.useState(false);
  return (
    <Field invalid={!!error}>
      <FieldLabel>{label}</FieldLabel>
      <div className='relative'>
        <Input
          className='pe-11'
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          type={shown ? 'text' : 'password'}
          value={value}
        />
        <IconButton
          className='absolute inset-y-0 end-0 my-auto'
          label={shown ? 'Hide password' : 'Show password'}
          onClick={() => setShown(s => !s)}
          size='md'
          tooltip={false}
        >
          {shown ? <EyeSlashIcon /> : <EyeIcon />}
        </IconButton>
      </div>
      <FieldError>{error}</FieldError>
    </Field>
  );
}

function EmailField({
  error,
  value,
  onChange,
}: {
  error?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field invalid={!!error}>
      <FieldLabel>Email address*</FieldLabel>
      <Input autoComplete='email' onChange={e => onChange(e.target.value)} type='email' value={value} />
      <FieldError>{error}</FieldError>
    </Field>
  );
}

/** Fake async step so loading labels show. */
function useFakeSubmit() {
  const [busy, setBusy] = React.useState(false);
  const run = (then: () => void) => {
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      then();
    }, 900);
  };
  return [busy, run] as const;
}

function emailError(email: string) {
  if (!email) return 'Please enter an email address';
  if (!EMAIL.test(email)) return 'Please enter a valid email address';
  return undefined;
}

function passwordErrors(password: string, confirm: string) {
  if (password.length < 8) return { password: 'Password must be at least 8 characters long' };
  if (password !== confirm) return { confirm: 'Passwords do not match' };
  return {};
}

// ── Sign In ──

type LoginView = 'sign-in' | 'forgot' | 'check-email';

export function SignInPage() {
  const [view, setView] = useView<LoginView>('sign-in');
  const [email, setEmail] = React.useState('thomas@example.org');

  return (
    <AuthLayout>
      {view === 'sign-in' && <SignInForm email={email} onEmail={setEmail} onForgot={() => setView('forgot')} />}
      {view === 'forgot' && (
        <ForgotForm email={email} onBack={() => setView('sign-in')} onEmail={setEmail} onSent={() => setView('check-email')} />
      )}
      {view === 'check-email' && (
        <StatusView
          body={
            <>
              Check <span className='text-fg-primary'>{email}</span> for instructions.
            </>
          }
          icon={<EnvelopeSimpleIcon />}
          title='Check Your Email'
        >
          <Button variant='outline'>Resend email</Button>
          <Button onClick={() => setView('sign-in')} variant='ghost'>
            Back to login
          </Button>
        </StatusView>
      )}
    </AuthLayout>
  );
}

function SignInForm({
  email,
  onEmail,
  onForgot,
}: {
  email: string;
  onEmail: (v: string) => void;
  onForgot: () => void;
}) {
  const navigate = useNavigate();
  const [password, setPassword] = React.useState('');
  const [errors, setErrors] = React.useState<{ email?: string; password?: string; form?: string }>({});
  const [busy, run] = useFakeSubmit();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = { email: emailError(email), password: password ? undefined : 'Password is required' };
    setErrors(next);
    if (next.email || next.password) return;
    // Mock: the password "wrong" shows the sign-in error; anything else signs in.
    run(() => (password === 'wrong' ? setErrors({ form: 'Wrong email or password' }) : navigate('/')));
  };

  return (
    <>
      <AuthHeading body='Log in to continue to Fluent.' title='Welcome' />
      <form className='flex flex-col gap-4' noValidate onSubmit={submit}>
        {errors.form && (
          <p className='rounded-control bg-surface-sunken px-4 py-2 text-body-sm' role='alert'>
            {errors.form}
          </p>
        )}
        <EmailField error={errors.email} onChange={onEmail} value={email} />
        <PasswordField error={errors.password} label='Password*' onChange={setPassword} value={password} />
        <button
          className='self-start text-body-sm text-fg-secondary underline hover:text-fg-primary'
          onClick={onForgot}
          type='button'
        >
          Forgot password?
        </button>
        <Button className='mt-2' disabled={busy} type='submit'>
          {busy ? 'Loading...' : 'Continue'}
        </Button>
      </form>
      <p className='mt-6 text-center text-meta text-fg-secondary'>
        By continuing, you agree to the{' '}
        <a className='underline hover:text-fg-primary' href='#/'>
          Privacy Policy
        </a>{' '}
        and{' '}
        <a className='underline hover:text-fg-primary' href='#/'>
          Terms
        </a>
        .
      </p>
    </>
  );
}

function ForgotForm({
  email,
  onEmail,
  onBack,
  onSent,
}: {
  email: string;
  onEmail: (v: string) => void;
  onBack: () => void;
  onSent: () => void;
}) {
  const [error, setError] = React.useState<string>();
  const [busy, run] = useFakeSubmit();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = emailError(email);
    setError(next);
    if (!next) run(onSent);
  };

  return (
    <>
      <AuthHeading body='Enter your email address to reset your password.' title='Forgot Your Password?' />
      <form className='flex flex-col gap-4' noValidate onSubmit={submit}>
        <EmailField error={error} onChange={onEmail} value={email} />
        <Button className='mt-2' disabled={busy} type='submit'>
          {busy ? 'Sending...' : 'Continue'}
        </Button>
        <Button onClick={onBack} type='button' variant='ghost'>
          Back to Fluent
        </Button>
      </form>
    </>
  );
}

// ── New Password Form ──
// Shared by Password Reset and Accept Invitation.

function NewPasswordForm({ submitLabel, onDone }: { submitLabel: string; onDone: () => void }) {
  const [password, setPassword] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [errors, setErrors] = React.useState<{ password?: string; confirm?: string }>({});
  const [busy, run] = useFakeSubmit();

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = passwordErrors(password, confirm);
    setErrors(next);
    if (!next.password && !next.confirm) run(onDone);
  };

  return (
    <form className='flex flex-col gap-4' noValidate onSubmit={submit}>
      <PasswordField
        error={errors.password}
        label='New password*'
        onChange={setPassword}
        placeholder='Minimum 8 characters'
        value={password}
      />
      <PasswordField error={errors.confirm} label='Re-enter new password*' onChange={setConfirm} value={confirm} />
      <Button className='mt-2' disabled={busy} type='submit'>
        {submitLabel}
      </Button>
    </form>
  );
}

function GoToLogin() {
  return (
    <Button asChild>
      <Link to='/login'>Go to Login</Link>
    </Button>
  );
}

// ── Password Reset ──

type ResetView = 'form' | 'validating' | 'expired' | 'success';

export function ResetPasswordPage() {
  const [view, setView] = useView<ResetView>('form');

  return (
    <AuthLayout>
      {view === 'validating' && (
        <StatusView
          body='Validating your reset link...'
          icon={<CircleNotchIcon className='animate-spin' />}
        />
      )}
      {view === 'expired' && (
        <StatusView
          body='This password reset link is no longer valid. Please request a new one.'
          icon={<LinkBreakIcon />}
          title='Link Expired'
        >
          <GoToLogin />
        </StatusView>
      )}
      {view === 'success' && (
        <StatusView
          body='Your password has been reset. Redirecting to login...'
          icon={<CheckCircleIcon />}
          title='Success!'
        />
      )}
      {view === 'form' && (
        <>
          <AuthHeading
            body='Enter a new password below to regain access to your account.'
            title='Reset Your Password'
          />
          <NewPasswordForm onDone={() => setView('success')} submitLabel='Reset password' />
        </>
      )}
    </AuthLayout>
  );
}

// ── Accept Invitation ──

type InviteView = 'form' | 'expired' | 'ready';

export function AcceptInvitationPage() {
  const [view, setView] = useView<InviteView>('form');

  return (
    <AuthLayout>
      {view === 'expired' && (
        <StatusView
          body='This invitation link has already been used or is no longer valid for security reasons.'
          icon={<LinkBreakIcon />}
          title='Link Expired'
        >
          <GoToLogin />
        </StatusView>
      )}
      {view === 'ready' && (
        <StatusView
          body='Your password has been set. Redirecting to your dashboard...'
          icon={<CheckCircleIcon />}
          title='Account Ready!'
        />
      )}
      {view === 'form' && (
        <>
          <AuthHeading body='Enter a new password below to change your password.' title='Change Your Password' />
          <NewPasswordForm onDone={() => setView('ready')} submitLabel='Set password' />
        </>
      )}
    </AuthLayout>
  );
}
