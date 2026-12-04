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
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { GoogleButton } from "@/components/patterns/google-button"
import { AppLink } from "@/components/patterns/link-provider"

/** Every piece of text LoginForm shows; pass some or all to translate it. */
export interface LoginFormLabels {
  title: string
  email: string
  emailPlaceholder: string
  password: string
  forgotPassword: string
  submit: string
  submitting: string
  separator: string
  google: string
  signupPrompt: string
  signupCta: string
}

export const defaultLoginFormLabels: LoginFormLabels = {
  title: "Welcome back",
  email: "Email",
  emailPlaceholder: "you@school.edu",
  password: "Password",
  forgotPassword: "Forgot password?",
  submit: "Sign in",
  submitting: "Signing in…",
  separator: "or continue with",
  google: "Continue with Google",
  signupPrompt: "Don't have an account?",
  signupCta: "Sign up",
}

/**
 * Email + password sign-in with a Google option. Presentational: the app
 * owns authentication and passes back `loading`, `googleLoading` and
 * `error`. Hide Google by omitting `onGoogle`. Translate with `labels`.
 */
function LoginForm({
  onSubmit,
  onGoogle,
  loading = false,
  googleLoading = false,
  error,
  forgotPasswordHref,
  signupHref,
  description = "Sign in to continue",
  labels: labelsProp,
  className,
}: {
  onSubmit: (values: { email: string; password: string }) => void
  onGoogle?: () => void
  loading?: boolean
  googleLoading?: boolean
  error?: string
  forgotPasswordHref?: string
  signupHref?: string
  /** Line under the title, e.g. "Sign in to access SLAI and other TRAIL Lab tools" */
  description?: React.ReactNode
  /** Overrides for the form's text, e.g. a translation */
  labels?: Partial<LoginFormLabels>
  className?: string
}) {
  const labels = { ...defaultLoginFormLabels, ...labelsProp }
  const uid = React.useId()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const busy = loading || googleLoading

  return (
    <Card data-slot="login-form" className={className}>
      <CardHeader className="text-center">
        <CardTitle className="text-h3">{labels.title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit({ email: email.trim(), password })
          }}
        >
          <FieldGroup>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Field>
              <FieldLabel htmlFor={`${uid}-email`}>{labels.email}</FieldLabel>
              <Input
                id={`${uid}-email`}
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
              <div className="flex items-center">
                <FieldLabel htmlFor={`${uid}-password`}>
                  {labels.password}
                </FieldLabel>
                {forgotPasswordHref && (
                  <AppLink
                    href={forgotPasswordHref}
                    className="ml-auto text-sm text-muted-foreground underline-offset-4 hover:underline"
                  >
                    {labels.forgotPassword}
                  </AppLink>
                )}
              </div>
              <Input
                id={`${uid}-password`}
                type="password"
                autoComplete="current-password"
                required
                disabled={busy}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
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
            {signupHref && (
              <p className="text-center text-sm text-muted-foreground">
                {labels.signupPrompt}{" "}
                <AppLink
                  href={signupHref}
                  className="text-foreground underline underline-offset-4"
                >
                  {labels.signupCta}
                </AppLink>
              </p>
            )}
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}

export { LoginForm }
