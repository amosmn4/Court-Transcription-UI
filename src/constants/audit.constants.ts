export const AUDIT_ACTIONS = {
  SESSION_CREATED: 'session_created',
  AUDIO_UPLOADED: 'audio_uploaded',
  TRANSCRIPT_GENERATED: 'transcript_generated',
  TRANSCRIPT_VIEWED: 'transcript_viewed',
  TRANSCRIPT_DOWNLOADED: 'transcript_downloaded',
  TRANSCRIPT_VERIFIED: 'transcript_verified',
  USER_LOGIN: 'user_login',
  USER_LOGOUT: 'user_logout',
} as const;

export const AUDIT_ACTION_LABELS = {
  [AUDIT_ACTIONS.SESSION_CREATED]: 'Session Created',
  [AUDIT_ACTIONS.AUDIO_UPLOADED]: 'Audio Uploaded',
  [AUDIT_ACTIONS.TRANSCRIPT_GENERATED]: 'Transcript Generated',
  [AUDIT_ACTIONS.TRANSCRIPT_VIEWED]: 'Transcript Viewed',
  [AUDIT_ACTIONS.TRANSCRIPT_DOWNLOADED]: 'Transcript Downloaded',
  [AUDIT_ACTIONS.TRANSCRIPT_VERIFIED]: 'Transcript Verified',
  [AUDIT_ACTIONS.USER_LOGIN]: 'User Login',
  [AUDIT_ACTIONS.USER_LOGOUT]: 'User Logout',
} as const;
