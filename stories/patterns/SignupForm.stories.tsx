import type { Meta, StoryObj } from "@storybook/react-vite"

import { SignupForm } from "@/components/patterns/signup-form"

const meta: Meta<typeof SignupForm> = {
  title: "Patterns/Auth/SignupForm",
  component: SignupForm,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: { onSubmit: () => {}, onGoogle: () => {}, loginHref: "#" },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof SignupForm>

export const Default: Story = {}

export const Creating: Story = { args: { loading: true } }

export const WithError: Story = {
  args: { error: "An account with this email already exists." },
}

/** `labels` replaces the form's text, here in Korean as Clue AI shows it. */
export const Translated: Story = {
  args: {
    description: "Clue AI과 다른 TRAIL Lab 도구에 접속하려면 가입하세요",
    labels: {
      title: "계정 만들기",
      name: "이름",
      email: "이메일",
      password: "비밀번호",
      passwordHint: "최소 6자",
      submit: "계정 만들기",
      separator: "또는",
      google: "Google로 가입",
      loginPrompt: "이미 계정이 있나요?",
      loginCta: "로그인",
    },
  },
}
