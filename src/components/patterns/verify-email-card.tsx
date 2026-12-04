"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"

/** Every piece of text VerifyEmailCard shows; pass some or all to translate it. */
export interface VerifyEmailCardLabels {
  processingTitle: string
  processingDescription: string
  signInTitle: string
  signInDescription: string
  signIn: string
  title: string
  /** Before a link is sent: who it will go to */
  sendDescription: (values: { email: string }) => React.ReactNode
  /** After a link is sent: who it went to */
  sentDescription: (values: { email: string }) => React.ReactNode
  send: string
  sending: string
  check: string
  checking: string
  resend: string
  resendAgain: string
  resendIn: (values: { seconds: number }) => string
  sentNote: string
}

const emphasizedEmail = (email: string) => (
  <span className="font-medium text-foreground">{email}</span>
)

export const defaultVerifyEmailCardLabels: VerifyEmailCardLabels = {
  processingTitle: "Verifying your email…",
  processingDescription: "This only takes a moment.",
  signInTitle: "Sign in again",
  signInDescription:
    "We couldn't find your session. Sign in to continue verifying your email.",
  signIn: "Go to sign in",
  title: "Verify your email",
  sendDescription: ({ email }) => (
    <>We&apos;ll send a verification link to {emphasizedEmail(email)}.</>
  ),
  sentDescription: ({ email }) => (
    <>We sent a verification link to {emphasizedEmail(email)}.</>
  ),
  send: "Send verification email",
  sending: "Sending…",
  check: "I've verified my email",
  checking: "Checking…",
  resend: "Resend verification email",
  resendAgain: "Resend again",
  resendIn: ({ seconds }) => `Resend in ${seconds}s`,
  sentNote: "Email sent. Check your spam folder if you don't see it.",
}

/**
 * "Verify your email" screen. Shows the address, a resend button with a
 * cooldown countdown, and an "I've verified" check. `linkProcessing` covers
 * arriving from the emailed link; without an `email` it falls back to a
 * prompt to sign in again.
 */
function VerifyEmailCard({
  email,
  sending = false,
  checking = false,
  linkProcessing = false,
  cooldownSeconds = 0,
  sentOnce = false,
  linkSent = true,
  onResend,
  onCheck,
  onLogin,
  labels: labelsProp,
  className,
}: {
  email?: string
  sending?: boolean
  checking?: boolean
  linkProcessing?: boolean
  /** Seconds until resend is allowed again; 0 enables the button */
  cooldownSeconds?: number
  /** A verification email has already been (re)sent this visit */
  sentOnce?: boolean
  /** A verification link has been sent. When false the card offers to send
   * one ("Send verification email", via `onResend`) instead. */
  linkSent?: boolean
  onResend?: () => void
  onCheck?: () => void
  onLogin?: () => void
  /** Overrides for the card's text, e.g. a translation */
  labels?: Partial<VerifyEmailCardLabels>
  className?: string
}) {
  const labels = { ...defaultVerifyEmailCardLabels, ...labelsProp }
  if (linkProcessing) {
    return (
      <Card data-slot="verify-email-card" className={className}>
        <CardContent className="p-0">
          <Empty className="p-4" role="status">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Spinner />
              </EmptyMedia>
              <EmptyTitle>{labels.processingTitle}</EmptyTitle>
              <EmptyDescription>
                {labels.processingDescription}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardContent>
      </Card>
    )
  }

  if (!email) {
    return (
      <Card data-slot="verify-email-card" className={className}>
        <CardHeader className="items-center text-center">
          <CardTitle className="text-h3">{labels.signInTitle}</CardTitle>
          <CardDescription>{labels.signInDescription}</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button className="w-full" onClick={onLogin}>
            {labels.signIn}
          </Button>
        </CardFooter>
      </Card>
    )
  }

  const cooling = cooldownSeconds > 0

  if (!linkSent) {
    return (
      <Card data-slot="verify-email-card" className={className}>
        <CardHeader className="items-center text-center">
          <CardTitle className="text-h3">Verify your email</CardTitle>
          <CardDescription>{labels.sendDescription({ email })}</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button
            className="w-full"
            disabled={sending || cooling}
            onClick={onResend}
          >
            {sending && <Spinner data-icon="inline-start" />}
            {sending ? labels.sending : labels.send}
          </Button>
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card data-slot="verify-email-card" className={className}>
      <CardHeader className="items-center text-center">
        <CardTitle className="text-h3">Verify your email</CardTitle>
        <CardDescription>{labels.sentDescription({ email })}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Button disabled={checking} onClick={onCheck}>
          {checking && <Spinner data-icon="inline-start" />}
          {checking ? labels.checking : labels.check}
        </Button>
        <Button
          variant="outline"
          disabled={sending || cooling}
          onClick={onResend}
        >
          {sending && <Spinner data-icon="inline-start" />}
          {sending
            ? labels.sending
            : cooling
              ? labels.resendIn({ seconds: cooldownSeconds })
              : sentOnce
                ? labels.resendAgain
                : labels.resend}
        </Button>
      </CardContent>
      {sentOnce && (
        <CardFooter className="justify-center text-sm text-muted-foreground">
          {labels.sentNote}
        </CardFooter>
      )}
    </Card>
  )
}

export { VerifyEmailCard }
