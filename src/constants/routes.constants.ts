export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  SESSIONS: '/sessions',
  SESSION_DETAIL: '/sessions/:sessionId',
  CREATE_SESSION: '/sessions/new',
  TRANSCRIPTS: '/transcripts',
  TRANSCRIPT_DETAIL: '/transcripts/:transcriptId',
  AUDIT: '/audit',
  SESSION_AUDIT: '/audit/session/:sessionId',
  PROFILE: '/profile',
} as const;

export const buildRoute = (
  route: string,
  params: Record<string, string | number> = {}
) => {
  let builtRoute = route;
  Object.entries(params).forEach(([key, value]) => {
    builtRoute = builtRoute.replace(`:${key}`, value.toString());
  });
  return builtRoute;
};
