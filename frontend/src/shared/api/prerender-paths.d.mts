export type ContentPath = {
  slug: string
  updatedAt: string | null
}

export function fetchContentPaths(
  apiUrl: string,
  publishedSlug: string,
): Promise<{ companies: ContentPath[]; articles: ContentPath[] }>
