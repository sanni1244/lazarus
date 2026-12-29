export type MediaSource = { db: string; collection: string; fields: readonly string[]; fixedId?: string };

export const PROJECT_MEDIA_FIELDS = ["image"] as const;
export const PROFILE_MEDIA_FIELDS = ["portraitImage"] as const;
export const PROFILE_ID = "main_profile";

export const MEDIA_SOURCES: Record<string, MediaSource> = {
  p: { db: "portfolioData", collection: "projects", fields: PROJECT_MEDIA_FIELDS },
  profile: { db: "portfolioData", collection: "profile", fields: PROFILE_MEDIA_FIELDS, fixedId: PROFILE_ID },
};
