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
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { GoogleButton } from "@/components/patterns/google-button"
import { AppLink } from "@/components/patterns/link-provider"

/** Every piece of text SignupForm shows; pass some or all to translate it. */
export interface SignupFormLabels {
  title: string
  name: string
  email: string
  emailPlaceholder: string
  password: string
  passwordHint: string
  submit: string
  submitting: string
  separator: string
  google: string
  loginPrompt: string
  loginCta: string
}

export const defaultSignupFormLabels: SignupFormLabels = {
  title: "Create an account",
  name: "Full name",
  email: "Email",
  emailPlaceholder: "you@school.edu",
  password: "Password",
  passwordHint: "At least 6 characters.",
  submit: "Create account",
  submitting: "Creating account…",
  separator: "or continue with",
  google: "Continue with Google",
  loginPrompt: "Already have an account?",
  loginCta: "Sign in",
}

/** Create-account form: name, email, password (min 6) and Google. */
function SignupForm({
  onSubmit,
  onGoogle,
  loading = false,
  googleLoading = false,
  error,
  loginHref,
  description = "Get started in a minute",
  labels: labelsProp,
  className,
}: {
  onSubmit: (values: { name: string; email: string; password: string }) => void
  onGoogle?: () => void
  loading?: boolean
  googleLoading?: boolean
  error?: string
  loginHref?: string
  /** Line under the title, e.g. "Sign up to access SLAI and other TRAIL Lab tools" */
  description?: React.ReactNode
  /** Overrides for the form's text, e.g. a translation */
  labels?: Partial<SignupFormLabels>
  className?: string
}) {
  const labels = { ...defaultSignupFormLabels, ...labelsProp }
  const uid = React.useId()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const busy = loading || googleLoading

  return (
    <Card data-slot="signup-form" className={className}>
      <CardHeader className="text-center">
        <CardTitle className="text-h3">{labels.title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit({ name: name.trim(), email: email.trim(), password })
          }}
        >
          <FieldGroup>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Field>
              <FieldLabel htmlFor={`${uid}-name`}>{labels.name}</FieldLabel>
              <Input
                id={`${uid}-name`}
                autoComplete="name"
                required
                disabled={busy}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${uid}-signup-email`}>
                {labels.email}
              </FieldLabel>
              <Input
                id={`${uid}-signup-email`}
                type="email"
                autoComplete="email"
                placeholder={labels.emailPlaceholder}
                required
                disabled={busy}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`${uid}-signup-password`}>
                {labels.password}
              </FieldLabel>
              <Input
                id={`${uid}-signup-password`}
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                disabled={busy}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <FieldDescription>{labels.passwordHint}</FieldDescription>
            </Field>
            <Button type="submit" disabled={busy}>
              {loading && <Spinner data-icon="inline-start" />}
              {loading ? labels.submitting : labels.submit}
            </Button>
            {onGoogle && (
              <>
                {/* The label masks the line with a background; on a card that must be
                    the card color, or it shows as a box in dark mode. */}
                <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                  {labels.separator}
                </FieldSeparator>
                <GoogleButton
                  loading={googleLoading}
                  disabled={loading}
                  onClick={onGoogle}
                >
                  {labels.google}
                </GoogleButton>
              </>
            )}
            {loginHref && (
              <p className="text-center text-sm text-muted-foreground">
                {labels.loginPrompt}{" "}
                <AppLink
                  href={loginHref}
                  className="text-foreground underline underline-offset-4"
                >
                  {labels.loginCta}
                </AppLink>
              </p>
            )}
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}

export { SignupForm }
