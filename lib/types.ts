export interface Note {
  id: string
  user_id: string
  title: string
  content: string
  is_favourite: boolean
  is_pinned: boolean
  is_public: boolean
  share_token: string | null
  created_at: string
  updated_at: string
}

export interface NoteFormData {
  title: string
  content: string
}
