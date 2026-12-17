export interface Project {
  id: number;
  title: string;
  description: string;
  image: string;
  tags: string[];
  github_url: string;
  live_url: string;
  full_description: string;
}

export interface Message {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export interface LinkRecord {
  id: string;
  url: string;
  created_at: string;
}

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };
