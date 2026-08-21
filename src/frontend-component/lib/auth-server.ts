import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import type { User } from '@/payload-types'

export async function getCurrentUser(): Promise<User | null> {
  try {
    const headersList = await headers()
    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({ headers: headersList })

    if (!user) {
      return null
    }

    // Optionally populate media avatar if it is just an ID
    if (typeof user.avatar === 'number') {
      try {
        const fullUser = await payload.findByID({
          collection: 'users',
          id: user.id,
          depth: 1,
        })
        return fullUser as User
      } catch {
        return user as User
      }
    }

    return user as User
  } catch (error) {
    console.error('Error fetching current user:', error)
    return null
  }
}
