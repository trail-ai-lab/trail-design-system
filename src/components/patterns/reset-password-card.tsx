"use client"

import * as React from "react"
import { CheckCircle2Icon } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"

/** Every piece of text ResetPasswordCard shows; pass some or all to translate it. */
export interface ResetPasswordCardLabels {
  validatingTitle: string
  validatingDescription: string
  doneTitle: string
  doneDescription: string
  invalidTitle: string
  invalidDescription: string
  requestNewLink: string
  title: string
  /** The line under the title; `email` is the account, when known */
  description: (values: { email?: string }) => React.ReactNode
  newPassword: string
  passwordHint: string
  tooShort: string
  confirmPassword: string
  mismatch: string
  submit: string
  submitting: string
}

export const defaultResetPasswordCardLabels: ResetPasswordCardLabels = {
  validatingTitle: "Checking your link…",
  validatingDescription: "One moment while we verify your reset link.",
  doneTitle: "Password updated",
  doneDescription: "Redirecting you to sign in…",
  invalidTitle: "Link expired",
  invalidDescription: "This reset link is invalid or has already been used.",
  requestNewLink: "Request a new link",
  title: "Set a new password",
  description: ({ email }) =>
    email ? (
      <>
        Choose a new password for{" "}
        <span className="font-medium text-foreground">{email}</span>.
      </>
    ) : (
      "Choose a password you haven't used here."
    ),
  newPassword: "New password",
  passwordHint: "At least 6 characters.",
  tooShort: "Use at least 6 characters.",
  confirmPassword: "Confirm password",
  mismatch: "Passwords don't match.",
  submit: "Reset password",
  submitting: "Saving…",
}

export type ResetPasswordStatus =
  "validating" | "invalid" | "ready" | "submitting" | "done"

/**
 * Set a new password from an emailed link. `validating` while the link is
 * checked, `invalid` for an expired or used link (offers a new one), `ready`
 * and `submitting` for the form, `done` once saved. Validates length (6+)
 * and that both entries match before submitting.
 */
function ResetPasswordCard({
  status,
  onSubmit,
  onRequestNewLink,
  error,
  email,
  labels: labelsProp,
  className,
}: {
  status: ResetPasswordStatus
  /** The account being reset, named in the form's description when known */
  email?: string
  onSubmit?: (password: string) => void
  onRequestNewLink?: () => void
  error?: string
  /** Overrides for the card's text, e.g. a translation */
  labels?: Partial<ResetPasswordCardLabels>
  className?: string
}) {
  const labels = { ...defaultResetPasswordCardLabels, ...labelsProp }
  const uid = React.useId()
  const [password, setPassword] = React.useState("")
  const [confirm, setConfirm] = React.useState("")
  const tooShort = password.length > 0 && password.length < 6
  const mismatch = confirm.length > 0 && confirm !== password
  const valid = password.length >= 6 && password === confirm

  if (status === "validating" || status === "done") {
    return (
      <Card data-slot="reset-password-card" className={className}>
        <CardContent className="p-0">
          <Empty className="p-4" role="status">
            <EmptyHeader>
              {status === "validating" ? (
                <EmptyMedia variant="icon">
                  <Spinner />
                </EmptyMedia>
              ) : (
                <EmptyMedia
                  variant="icon"
                  className="bg-success/10 text-success"
                >
                  <CheckCircle2Icon />
                </EmptyMedia>
              )}
              <EmptyTitle>
                {status === "validating"
                  ? labels.validatingTitle
                  : labels.doneTitle}
              </EmptyTitle>
              <EmptyDescription>
                {status === "validating"
                  ? labels.validatingDescription
                  : labels.doneDescription}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardContent>
      </Card>
    )
  }

  if (status === "invalid") {
    return (
      <Card data-slot="reset-password-card" className={className}>
        <CardHeader className="items-center text-center">
          <CardTitle className="text-h3">{labels.invalidTitle}</CardTitle>
          <CardDescription>
            {error ?? labels.invalidDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button className="w-full" onClick={onRequestNewLink}>
            {labels.requestNewLink}
          </Button>
        </CardContent>
      </Card>
    )
  }

  const submitting = status === "submitting"
  return (
    <Card data-slot="reset-password-card" className={className}>
      <CardHeader className="text-center">
        <CardTitle className="text-h3">{labels.title}</CardTitle>
        <CardDescription>{labels.description({ email })}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (valid) onSubmit?.(password)
          }}
        >
          <FieldGroup>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Field data-invalid={tooShort || undefined}>
              <FieldLabel htmlFor={`${uid}-new-password`}>
                {labels.newPassword}
              </FieldLabel>
              <Input
                id={`${uid}-new-password`}
                type="password"
                autoComplete="new-password"
                aria-invalid={tooShort}
                disabled={submitting}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              {tooShort ? (
                <FieldError>{labels.tooShort}</FieldError>
              ) : (
                <FieldDescription>{labels.passwordHint}</FieldDescription>
              )}
            </Field>
            <Field data-invalid={mismatch || undefined}>
              <FieldLabel htmlFor={`${uid}-confirm-password`}>
                {labels.confirmPassword}
              </FieldLabel>
              <Input
                id={`${uid}-confirm-password`}
                type="password"
                autoComplete="new-password"
                aria-invalid={mismatch}
                disabled={submitting}
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
              />
              {mismatch && <FieldError>{labels.mismatch}</FieldError>}
            </Field>
            <Button type="submit" disabled={!valid || submitting}>
              {submitting && <Spinner data-icon="inline-start" />}
              {submitting ? labels.submitting : labels.submit}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}

export { ResetPasswordCard }
