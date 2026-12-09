export interface UserProfile {
  id: string;
  name: string;
  username?: string | null;
  email: string;
  image?: string | null;
  createdAt: string;
  updatedAt: string;
}
