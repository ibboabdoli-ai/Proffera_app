const previewOriginPattern = /^https:\/\/proffera-jhap-[a-z0-9-]+-wzardmn\.vercel\.app$/;

declare const process: { env: { EXPO_PUBLIC_PROFFERA_PREVIEW_ORIGIN?: string } };

export function parseProfferaPreviewOrigin(value: string | undefined) {
  const origin = value?.trim();
  return origin && previewOriginPattern.test(origin) ? origin : null;
}

const previewSetting = process.env.EXPO_PUBLIC_PROFFERA_PREVIEW_ORIGIN;

export const profferaPreviewOrigin = parseProfferaPreviewOrigin(previewSetting);
export const profferaPreviewMisconfigured = Boolean(previewSetting && !profferaPreviewOrigin);
