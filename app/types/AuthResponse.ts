import { UserType } from './UserType'

export type AuthResponse = {
  user: UserType
  accessToken: string
}
