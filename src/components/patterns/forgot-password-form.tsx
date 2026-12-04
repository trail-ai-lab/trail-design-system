"use client"

import * as React from "react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { AppLink } from "@/components/patterns/link-provider"

/** Every piece of text ForgotPasswordForm shows; pass some or all to translate it. */
export interface ForgotPasswordFormLabels {
  title: string
  description: string
  email: string
  submit: string
  sending: string
  sentTitle: string
  /** The confirmation; `email` is the address typed, or "" */
  sentDescription: (values: { email: string }) => React.ReactNode
  backToLogin: string
}

export const defaultForgotPasswordFormLabels: ForgotPasswordFormLabels = {
  title: "Forgot password?",
  description: "Enter your email and we'll send you a reset link.",
  email: "Email",
  submit: "Send reset link",
  sending: "Sending…",
  sentTitle: "Check your email",
  sentDescription: ({ email }) =>
    `If an account exists for ${email || "that address"}, we sent a link to reset your password.`,
  backToLogin: "Back to sign in",
}

/**
 * Request a password-reset email. Moves from `idle` to `sending` to `sent`
 * (a confirmation view with a way back to sign-in). Translate with `labels`.
 */
function ForgotPasswordForm({
  status = "idle",
  onSubmit,
  error,
  loginHref,
  labels: labelsProp,
  className,
}: {
  status?: "idle" | "sending" | "sent"
  onSubmit: (email: string) => void
  error?: string
  loginHref?: string
  /** Overrides for the form's text, e.g. a translation */
  labels?: Partial<ForgotPasswordFormLabels>
  className?: string
}) {
  const labels = { ...defaultForgotPasswordFormLabels, ...labelsProp }
  const uid = React.useId()
  const [email, setEmail] = React.useState("")

  if (status === "sent") {
    return (
      <Card data-slot="forgot-password-form" className={className}>
        <CardHeader className="items-center text-center">
          <CardTitle className="text-h3">{labels.sentTitle}</CardTitle>
          <CardDescription>{labels.sentDescription({ email })}</CardDescription>
        </CardHeader>
        {loginHref && (
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <AppLink href={loginHref}>{labels.backToLogin}</AppLink>
            </Button>
          </CardContent>
        )}
      </Card>
    )
  }

  const sending = status === "sending"
  return (
    <Card data-slot="forgot-password-form" className={className}>
      <CardHeader className="text-center">
        <CardTitle className="text-h3">{labels.title}</CardTitle>
        <CardDescription>{labels.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit(email.trim())
          }}
        >
          <FieldGroup>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Field>
              <FieldLabel htmlFor={`${uid}-forgot-email`}>
                {labels.email}
              </FieldLabel>
              <Input
                id={`${uid}-forgot-email`}
                type="email"
                autoComplete="email"
                required
                disabled={sending}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>
            <Button type="submit" disabled={sending}>
              {sending && <Spinner data-icon="inline-start" />}
              {sending ? labels.sending : labels.submit}
            </Button>
            {loginHref && (
              <p className="text-center text-sm text-muted-foreground">
                <AppLink
                  href={loginHref}
                  className="text-foreground underline underline-offset-4"
                >
                  {labels.backToLogin}
                </AppLink>
              </p>
            )}
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}

export { ForgotPasswordForm }
