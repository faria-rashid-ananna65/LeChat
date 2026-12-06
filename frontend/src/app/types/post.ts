export interface PostUser {
  id: string;
  name: string;
  avatar?: string | null;
  image?: string | null;
}

export interface PostComment {
  id: string;
  text: string;
  userId: string;
  createdAt: string;
  user: PostUser;
}

export interface PostItem {
  id: string;
  caption?: string | null;
  image?: string | null;
  userId: string;
  createdAt: string;
  user: PostUser;
  likes: { userId: string }[];
  comments: PostComment[];
  _count: {
    likes: number;
    comments: number;
  };
}
