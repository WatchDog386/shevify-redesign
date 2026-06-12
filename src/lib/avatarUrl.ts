const SUPABASE_HOST_FRAGMENT = ".supabase.co/";

export const normalizeAvatarUrl = (input: string | null | undefined): string | undefined => {
  if (!input) {
    return undefined;
  }

  const trimmed = input.trim();

  if (!trimmed) {
    return undefined;
  }

  if (trimmed.startsWith("blob:") || trimmed.startsWith("data:")) {
    return trimmed;
  }

  const normalizedPath = trimmed.replace("/storage/v1/object/avatars/", "/storage/v1/object/public/avatars/");

  if (normalizedPath.startsWith("https://") || normalizedPath.startsWith("http://")) {
    return normalizedPath;
  }

  if (normalizedPath.startsWith("//")) {
    return `https:${normalizedPath}`;
  }

  if (normalizedPath.includes(SUPABASE_HOST_FRAGMENT)) {
    return `https://${normalizedPath}`;
  }

  return normalizedPath;
};