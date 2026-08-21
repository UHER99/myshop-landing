import type { User } from '@/payload-types'

export interface LoginResponse {
  message?: string
  user: User
  token?: string
  exp?: number
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const response = await fetch('/api/users/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ email, password }),
  })

  const data = await response.json()

  if (!response.ok) {
    const errorMsg =
      data?.errors?.[0]?.message || data?.message || 'Login failed. Please check your credentials.'
    throw new Error(errorMsg)
  }

  return data
}

export async function register(
  email: string,
  password: string,
  name: string,
  phone?: string,
): Promise<LoginResponse> {
  const response = await fetch('/api/users', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({
      email,
      password,
      name,
      phone: phone || undefined,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    const errorMsg =
      data?.errors?.[0]?.message || data?.message || 'Registration failed. Please try again.'
    throw new Error(errorMsg)
  }

  // Auto-login after successful registration
  return await login(email, password)
}

export async function logout(): Promise<void> {
  const response = await fetch('/api/users/logout', {
    method: 'POST',
    credentials: 'include',
  })

  if (!response.ok) {
    console.error('Logout request failed')
  }
}

export interface UpdateProfileParams {
  id: number
  name?: string
  email?: string
  phone?: string
  avatarFile?: File | null
  avatarId?: number | null
}

export async function updateProfile({
  id,
  name,
  email,
  phone,
  avatarFile,
  avatarId,
}: UpdateProfileParams): Promise<User> {
  let uploadedAvatarId = avatarId

  if (avatarFile) {
    const formData = new FormData()
    formData.append('file', avatarFile)
    formData.append('alt', `${name || 'User'} Avatar`)

    const mediaResponse = await fetch('/api/media', {
      method: 'POST',
      credentials: 'include',
      body: formData,
    })

    const mediaData = await mediaResponse.json()

    if (!mediaResponse.ok) {
      const errorMsg =
        mediaData?.errors?.[0]?.message || mediaData?.message || 'Failed to upload avatar image.'
      throw new Error(errorMsg)
    }

    uploadedAvatarId = mediaData.doc?.id
  }

  const patchBody: Record<string, unknown> = {}
  if (name !== undefined) patchBody.name = name
  if (email !== undefined) patchBody.email = email
  if (phone !== undefined) patchBody.phone = phone
  if (uploadedAvatarId !== undefined) patchBody.avatar = uploadedAvatarId

  const response = await fetch(`/api/users/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(patchBody),
  })

  const data = await response.json()

  if (!response.ok) {
    const errorMsg =
      data?.errors?.[0]?.message || data?.message || 'Failed to update profile.'
    throw new Error(errorMsg)
  }

  return data.doc || data
}

export async function updatePassword(id: number, password: string): Promise<User> {
  const response = await fetch(`/api/users/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({ password }),
  })

  const data = await response.json()

  if (!response.ok) {
    const errorMsg =
      data?.errors?.[0]?.message || data?.message || 'Failed to update password.'
    throw new Error(errorMsg)
  }

  return data.doc || data
}
