export type ItemFlag = 1 | 2 | 4 | 8 | 16;

export const FLAGS = {
  SFW: 1 as ItemFlag,
  NSFW: 2 as ItemFlag,
  NSFL: 4 as ItemFlag,
  NSFP: 8 as ItemFlag,
  POL: 16 as ItemFlag,
} as const;

export interface AuthConfig {
  pp: string;
  me: string;
  nonce: string;         // first 16 hex chars of me.id (CSRF nonce)
  user: { name: string; identifier: string; mark: number; score: number };
  fetchedAt: string;
  validUntil: string;
}

export interface Pr0Config {
  flags: number;
  itemsPerPage: number;
  output: "human" | "json";
  dateFormat: "relative" | "absolute";
}

export interface UserMeResponse {
  name: string;
  registered: number;
  identifier: string;
  mark: number;
  score: number;
  banInfo: { banned: boolean; bannedUntil: number | null };
  subscribedUntil: number;
  avatar: string | null;
  ts: number;
  cache: null;
  rt: number;
  qc: number;
}

export interface Item {
  id: number;
  promoted: number;
  up: number;
  down: number;
  created: number;
  image: string;
  thumb: string;
  flags: number;
  user: string;
  mark: number;
  tags: Tag[];
}

export interface Tag {
  id: number;
  confidence: number;
  tag: string;
}

export interface Comment {
  id: number;
  parent?: number;
  itemId?: number;
  content: string;
  created: number;
  up: number;
  down: number;
  name: string;
  mark: number;
}

export interface ItemInfo {
  tags: Tag[];
  comments: Comment[];
  ts: number;
  cache: null;
  rt: number;
  qc: number;
}

export interface InboxPending {
  messages: number;
  comments: number;
  notifications: number;
  follows: number;
  digests: number;
}

export interface ProfileInfo {
  user: {
    id: number;
    name: string;
    registered: number;
    score: number;
    up: number;
    down: number;
    mark: number;
    banned: number;
    bannedUntil: number | null;
    commentDelete: number;
    itemDelete: number;
    inactive: number;
    canReceiveMessages: boolean;
    avatar: string;
    avatarId: number;
  };
  comments: Comment[] | null;
  items: Item[] | null;
  likes: null;
  commentLikes: null;
}

export interface ProfileUserComments {
  comments: Comment[];
  hasOlder: boolean;
  hasNewer: boolean;
  user: { id: number; name: string; mark: number };
  items: null;
}
