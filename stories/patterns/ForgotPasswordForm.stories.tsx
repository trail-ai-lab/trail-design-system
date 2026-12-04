import type { Meta, StoryObj } from "@storybook/react-vite"

import { ForgotPasswordForm } from "@/components/patterns/forgot-password-form"

const meta: Meta<typeof ForgotPasswordForm> = {
  title: "Patterns/Auth/ForgotPasswordForm",
  component: ForgotPasswordForm,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { onSubmit: () => {}, loginHref: "#" },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof ForgotPasswordForm>

export const Idle: Story = {}

export const Sending: Story = { args: { status: "sending" } }

export const Sent: Story = { args: { status: "sent" } }

export const WithError: Story = {
  args: { error: "Too many requests. Try again in a few minutes." },
}

/** `labels` replaces the form's text; `sentDescription` gets the address. */
export const Translated: Story = {
  args: {
    status: "sent",
    labels: {
      sentTitle: "이메일을 확인하세요",
      sentDescription: ({ email }) =>
        `${email || "입력한 주소"}(으)로 비밀번호 재설정 링크를 보냈습니다.`,
      backToLogin: "로그인으로 돌아가기",
    },
  },
}
