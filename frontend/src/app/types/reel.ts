export interface ReelUser {
  id: string;
  name: string;
  username?: string;
  image?: string | null;
}

export interface ReelComment {
  id: string;
  text: string;
  userId: string;
  createdAt: string;
  user: ReelUser;
}

export interface ReelItem {
  id: string;
  video: string;
  caption?: string | null;
  userId: string;
  createdAt: string;
  user: ReelUser;
  likes: { userId: string }[];
  comments: ReelComment[];
  _count: {
    likes: number;
    comments: number;
  };
}
