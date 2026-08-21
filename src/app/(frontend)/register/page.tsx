import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/frontend-component/lib/auth-server'
import RegisterForm from '@/frontend-component/features/auth/components/RegisterForm'

export const dynamic = 'force-dynamic'

export default async function RegisterPage() {
  const user = await getCurrentUser()

  if (user) {
    redirect('/home')
  }

  return (
    <div className="flex min-h-[calc(100vh-144px)] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <RegisterForm />
    </div>
  )
}
