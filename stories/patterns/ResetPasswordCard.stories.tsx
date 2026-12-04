import type { Meta, StoryObj } from "@storybook/react-vite"

import { ResetPasswordCard } from "@/components/patterns/reset-password-card"

const meta: Meta<typeof ResetPasswordCard> = {
  title: "Patterns/Auth/ResetPasswordCard",
  component: ResetPasswordCard,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { status: "ready", onSubmit: () => {}, onRequestNewLink: () => {} },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof ResetPasswordCard>

/** Type a short or mismatched password to see inline validation. */
export const Ready: Story = {}

export const Validating: Story = { args: { status: "validating" } }

export const Invalid: Story = { args: { status: "invalid" } }

export const Submitting: Story = { args: { status: "submitting" } }

export const Done: Story = { args: { status: "done" } }

/** Names the account when the email is known. */
export const WithEmail: Story = { args: { email: "jane@school.edu" } }

/** `labels` replaces the card's text, here in Korean. */
export const Translated: Story = {
  args: {
    labels: {
      title: "새 비밀번호 설정",
      description: () => "새 비밀번호를 입력하고 확인하세요.",
      newPassword: "새 비밀번호",
      passwordHint: "최소 6자",
      tooShort: "비밀번호는 최소 6자여야 합니다.",
      confirmPassword: "비밀번호 확인",
      mismatch: "비밀번호가 일치하지 않습니다.",
      submit: "비밀번호 업데이트",
    },
  },
}
