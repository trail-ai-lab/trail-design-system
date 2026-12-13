"use client"

import * as React from "react"
import { ArrowUpIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { useControllableState } from "@/lib/use-controllable-state"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "@/components/ui/message"
import { Spinner } from "@/components/ui/spinner"

/**
 * The building blocks every TRAIL chat shares — SLAI's Q&A and Clue AI's
 * partner chat — so they read as one interface:
 *
 *   ChatLog       the conversation, a polite live region
 *   ChatRow       one message, on shadcn's Message and Bubble: the person's
 *                 own on the right in a brand bubble; the other side on the
 *                 left with an avatar, an optional header (badges) and
 *                 footer (evidence, actions)
 *   ChatTypingRow the other side is composing a reply
 *   ChatComposer  the input with a send button, and an optional row under it
 */

function ChatLog({
  loading = false,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  /** The other side is replying; marks the log busy */
  loading?: boolean
}) {
  return (
    <div
      data-slot="chat-log"
      role="log"
      aria-live="polite"
      aria-label="Conversation"
      aria-busy={loading}
      className={cn("flex flex-col gap-4", className)}
      {...props}
    >
      {children}
    </div>
  )
}

function ChatRow({
  from,
  tone = "primary",
  bubble = false,
  avatar,
  header,
  footer,
  className,
  children,
}: {
  /** "self" is the person using the screen */
  from: "self" | "other"
  /**
   * The person's own bubble: "muted" (shadcn's Chat: grey, so the answers
   * stay the thing to read), brand color, or "neutral" (foreground) where
   * the brand color already means something else (e.g. Clue AI, where red
   * is "Hallucination")
   */
  tone?: "primary" | "neutral" | "muted"
  /** Put the other side's text in a muted bubble, like a character speaking */
  bubble?: boolean
  /** The other side's avatar (ignored for "self") */
  avatar?: React.ReactNode
  /** Above the message, e.g. a grounding or topic badge */
  header?: React.ReactNode
  /** Under the message, e.g. sources or actions */
  footer?: React.ReactNode
  className?: string
  /** The message: text goes in a bubble; your own element (e.g. an answer
   * with citations, or a card) renders as it is */
  children: React.ReactNode
}) {
  const self = from === "self"
  const variant = self
    ? tone === "muted"
      ? "muted"
      : "default"
    : bubble
      ? "muted"
      : "ghost"
  return (
    <Message
      data-slot="chat-row"
      data-from={from}
      align={self ? "end" : "start"}
      className={cn("gap-3", className)}
    >
      {!self && avatar && (
        // Answers run long, so the avatar sits by their first line rather
        // than shadcn's default, the last.
        <MessageAvatar className="min-w-0 self-start bg-transparent group-has-data-[slot=message-footer]/message:translate-y-0">
          {avatar}
        </MessageAvatar>
      )}
      <MessageContent className="gap-2">
        {header && (
          <MessageHeader className="px-0 font-normal">{header}</MessageHeader>
        )}
        {typeof children === "string" ? (
          <Bubble
            variant={variant}
            align={self ? "end" : "start"}
            className={cn(
              self && "max-w-5/6",
              // Clue AI keeps red for "Hallucination": your own bubble is
              // foreground there.
              self &&
                tone === "neutral" &&
                "*:data-[slot=bubble-content]:bg-foreground *:data-[slot=bubble-content]:text-background"
            )}
          >
            <BubbleContent
              className={cn(
                "wrap-anywhere",
                bubble && !self && "px-4 py-3 text-pretty"
              )}
            >
              {children}
            </BubbleContent>
          </Bubble>
        ) : (
          children
        )}
        {footer && (
          <MessageFooter className="px-0 font-normal text-foreground">
            {footer}
          </MessageFooter>
        )}
      </MessageContent>
    </Message>
  )
}

function ChatTypingRow({
  avatar,
  label,
  className,
}: {
  avatar?: React.ReactNode
  /** e.g. "Riley is typing" */
  label?: string
  className?: string
}) {
  return (
    <div
      data-slot="chat-typing-row"
      className={cn("flex items-center gap-3", className)}
    >
      {avatar}
      <Spinner
        className="size-3.5 text-muted-foreground"
        aria-label={label ?? "Replying"}
      />
      {label && <span className="text-xs text-muted-foreground">{label}…</span>}
    </div>
  )
}

function ChatComposer({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSend,
  placeholder,
  disabled = false,
  sendLabel = "Send message",
  leading,
  toolbar,
  footer,
  className,
}: {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Called with the trimmed text; the input then clears */
  onSend?: (text: string) => void
  placeholder?: string
  disabled?: boolean
  /** Accessible name of the send button */
  sendLabel?: string
  /** Above the input, e.g. what the message is about */
  leading?: React.ReactNode
  /** Inside the box, under the text, left of the send button: e.g. what
   * answers draw on */
  toolbar?: React.ReactNode
  /** Under the box, e.g. a note about who decides */
  footer?: React.ReactNode
  className?: string
}) {
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  })
  const canSend = Boolean(value.trim()) && !disabled
  const submit = () => {
    if (!value.trim() || disabled) return
    onSend?.(value.trim())
    setValue("")
  }

  return (
    <div
      data-slot="chat-composer"
      className={cn("flex flex-col items-stretch gap-1.5", className)}
    >
      {leading}
      {/* shadcn's Chat composer: a text box with its toolbar and the send
          button inside, under the text. Enter sends; Shift+Enter is a new
          line. */}
      <InputGroup data-disabled={disabled || undefined}>
        <InputGroupTextarea
          placeholder={placeholder}
          aria-label={placeholder ?? "Message"}
          value={value}
          disabled={disabled}
          rows={1}
          className="max-h-40 min-h-12"
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault()
              submit()
            }
          }}
        />
        <InputGroupAddon
          align="block-end"
          className="gap-2 pt-1 text-xs text-muted-foreground"
        >
          {toolbar && (
            <div
              data-slot="chat-composer-toolbar"
              className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
            >
              {toolbar}
            </div>
          )}
          {/* Grey until there's something to send, not faded red: the brand
              color is for an action that can be taken. */}
          <InputGroupButton
            variant={canSend ? "default" : "secondary"}
            size="icon-sm"
            aria-label={sendLabel}
            disabled={!canSend}
            onClick={submit}
            className="ml-auto disabled:opacity-100"
          >
            <ArrowUpIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {footer && (
        <p
          data-slot="chat-composer-footer"
          className="px-1 text-xs text-muted-foreground"
        >
          {footer}
        </p>
      )}
    </div>
  )
}

export { ChatLog, ChatRow, ChatTypingRow, ChatComposer }
