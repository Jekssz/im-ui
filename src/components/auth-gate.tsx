import Image from 'next/image';
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiLoader4Line,
  RiLock2Line,
  RiMailLine,
  RiShieldCheckLine,
} from '@remixicon/react';
import type { ChangeEventHandler, ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from 'cn';
import { Label } from './primitives/label';


export type AuthGateRootProps = ComponentPropsWithoutRef<'div'>;

function Root({ className, ...props }: AuthGateRootProps) {
  return <div {...props} className={cn('flex min-h-dvh bg-white', className)} />;
}

export type AuthGateSectionProps = ComponentPropsWithoutRef<'section'>;

function Section({ className, ...props }: AuthGateSectionProps) {
  return (
    <section
      {...props}
      className={cn('flex min-h-dvh w-full flex-1 flex-col items-center justify-center', className)}
    />
  );
}

export interface AuthGateBrandProps extends ComponentPropsWithoutRef<'div'> {
  src: string;
  alt: string;
  width: number;
  height: number;
}

function Brand({ children, className, src, alt, width, height, ...props }: AuthGateBrandProps) {
  return (
    <div {...props} className={cn('relative z-10 flex items-center gap-3 pt-4', className)}>
      <Image src={src} alt={alt} width={width} height={height} priority className="h-auto w-33" />
      {children && (
        <span className="border-l border-white/20 pl-3 text-[14px] font-bold uppercase tracking-[0.2em]">
          {children}
        </span>
      )}
    </div>
  );
}

function Form(props: ComponentPropsWithoutRef<'form'>) {
  return <form {...props} />;
}

export type AuthGateInputVariant = 'email' | 'otp' | 'password';

export interface AuthGateInputProps {
  variant: AuthGateInputVariant;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoFocus: boolean;
}

function Input({ variant, label, value, onChange, placeholder, autoFocus }: AuthGateInputProps) {
  const handleChange: ChangeEventHandler<HTMLInputElement> = (event) => {
    const inputValue = event.target.value;
    onChange(variant === 'otp' ? inputValue.replace(/\D/g, '').slice(0, 6) : inputValue);
  };
  const Icon = variant === 'email' ? RiMailLine : RiLock2Line;

  return (
    <Label className="block">
      <span className="mb-2 block text-xs font-semibold text-neutral-700">{label}</span>
      {variant === 'otp' ? (
        <input
          autoComplete="one-time-code"
          autoFocus={autoFocus}
          inputMode="numeric"
          pattern="[0-9]{6}"
          maxLength={6}
          required
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          className="h-14 w-full border border-neutral-300 text-center font-mono text-xl tracking-[0.45em] outline-none placeholder:text-neutral-300 focus:border-neutral-900"
        />
      ) : (
        <span className="flex h-12 items-center gap-3 border border-neutral-300 px-3.5 focus-within:border-neutral-900">
          <Icon size={18} className="text-neutral-400" />
          <input
            autoComplete={variant === 'email' ? 'email' : 'current-password'}
            autoFocus={autoFocus}
            type={variant}
            required
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
          />
        </span>
      )}
    </Label>
  );
}

export interface AuthGateSubmitButtonProps extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  busy?: boolean;
  children: ReactNode;
}

function SubmitButton({ busy = false, children, className, disabled, ...props }: AuthGateSubmitButtonProps) {
  return (
    <button
      {...props}
      type="submit"
      disabled={busy || disabled}
      className={cn(
        'flex h-12 w-full items-center justify-center gap-2 bg-red text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:cursor-wait disabled:opacity-60',
        className,
      )}
    >
      {busy ? (
        <RiLoader4Line size={18} className="animate-spin" />
      ) : (
        <>
          {children} <RiArrowRightLine size={18} />
        </>
      )}
    </button>
  );
}

export interface AuthGateBackButtonProps extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  children: ReactNode;
}

function BackButton({ children, className, ...props }: AuthGateBackButtonProps) {
  return (
    <button
      {...props}
      type="button"
      className={cn(
        'mt-3 flex items-center gap-2 text-xs font-medium text-neutral-500 hover:text-neutral-900 sm:mt-5',
        className,
      )}
    >
      <RiArrowLeftLine size={16} />
      {children}
    </button>
  );
}

export type AuthGateAlertProps = ComponentPropsWithoutRef<'p'> & {
  variant: 'error' | 'notice';
};

function Alert({ variant, className, ...props }: AuthGateAlertProps) {
  const isError = variant === 'error';

  return (
    <p
      {...props}
      role={isError ? 'alert' : 'status'}
      className={cn(
        'border px-3 py-2.5 text-xs leading-5',
        isError
          ? 'border-red-200 bg-red-50 text-red-800'
          : 'border-emerald-200 bg-emerald-50 text-emerald-800',
        className,
      )}
    />
  );
}

export interface AuthGateOtpActionsProps {
  busy: boolean;
  onResend: () => void;
}

function OtpActions({ busy, onResend }: AuthGateOtpActionsProps) {
  return (
    <div className="mt-3 flex items-center justify-between text-[11px] text-neutral-400">
      <span>O código expira em 5 minutos.</span>
      <button
        type="button"
        disabled={busy}
        onClick={onResend}
        className="font-semibold text-neutral-700 underline underline-offset-2 disabled:opacity-50"
      >
        Reenviar código
      </button>
    </div>
  );
}

export type AuthGateSecurityNoteProps = ComponentPropsWithoutRef<'div'>;

function SecurityNote({
  children = 'Autenticação segura com código de uso único',
  className,
  ...props
}: AuthGateSecurityNoteProps) {
  return (
    <div
      {...props}
      className={cn(
        'mt-4 flex items-center justify-center gap-2 border-t border-neutral-100 pt-3 text-[10px] text-neutral-400 sm:mt-10 sm:pt-5',
        className,
      )}
    >
      <RiShieldCheckLine size={15} />
      {children}
    </div>
  );
}

export type AuthGateSessionUnavailableNoticeProps = ComponentPropsWithoutRef<'p'>;

function SessionUnavailableNotice({
  children = 'Não foi possível validar a sessão com a API. Você ainda pode tentar entrar.',
  className,
  ...props
}: AuthGateSessionUnavailableNoticeProps) {
  return (
    <p {...props} role="status" className={cn('mt-6 text-center text-[11px] leading-5 text-amber-700', className)}>
      {children}
    </p>
  );
}

export interface AuthGateUnauthorizedPage extends ComponentPropsWithoutRef<'div'> {
    title: string;
    description: string;
    actionLabel: string;
    onAction: () => void;
}

function UnauthorizedPage({ className, children, title, description, actionLabel, onAction, ...props }: AuthGateUnauthorizedPage) {
  return <Root {...props} className={cn('flex min-h-screen items-center justify-center bg-[#f7f7f7] px-5', className)}>
    <Section className="w-full max-w-md p-8 text-center">
        <div className="mx-auto mb-5 flex h-11 w-11 items-center justify-center bg-amber-50 text-amber-700"><RiLock2Line size={20} /></div>
        <h1 className="text-xl font-semibold text-neutral-900">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-neutral-500">{description}</p>
        <button onClick={onAction} className="mt-6 bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-neutral-700">{actionLabel}</button>
      </Section>
  </Root>;
}


export const AuthGate = {
  Root,
  Section,
  Brand,
  Form,
  Input,
  SubmitButton,
  BackButton,
  Alert,
  OtpActions,
  SecurityNote,
  SessionUnavailableNotice,
  UnauthorizedPage,
};