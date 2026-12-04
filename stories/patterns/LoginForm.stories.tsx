import type { Meta, StoryObj } from "@storybook/react-vite"

import { LoginForm } from "@/components/patterns/login-form"

const meta: Meta<typeof LoginForm> = {
  title: "Patterns/Auth/LoginForm",
  component: LoginForm,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: {
    onSubmit: () => {},
    onGoogle: () => {},
    forgotPasswordHref: "#",
    signupHref: "#",
  },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof LoginForm>

export const Default: Story = {}

export const SigningIn: Story = { args: { loading: true } }

export const GoogleLoading: Story = { args: { googleLoading: true } }

export const WithError: Story = {
  args: { error: "Incorrect email or password." },
}

export const WithoutGoogle: Story = { args: { onGoogle: undefined } }

/** `labels` replaces the form's text, here in Korean as Clue AI shows it. */
export const Translated: Story = {
  args: {
    description: "Clue AI과 다른 TRAIL Lab 도구에 접속하려면 로그인하세요",
    labels: {
      title: "다시 만나 반가워요",
      email: "이메일",
      password: "비밀번호",
      forgotPassword: "비밀번호를 잊으셨나요?",
      submit: "로그인",
      submitting: "로그인 중...",
      separator: "또는",
      google: "Google로 로그인",
      signupPrompt: "계정이 없나요?",
      signupCta: "회원가입",
    },
  },
}
