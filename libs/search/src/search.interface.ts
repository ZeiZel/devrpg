/**
 * Search result interface
 */
export interface SearchResult<T> {
  hits: SearchHit<T>[];
  total: number;
  took: number;
  maxScore: number | null;
}

export interface SearchHit<T> {
  id: string;
  score: number;
  source: T;
  highlight?: Record<string, string[]>;
}

/**
 * Search options
 */
export interface SearchOptions {
  from?: number;
  size?: number;
  sort?: Array<Record<string, 'asc' | 'desc'>>;
  highlight?: {
    fields: Record<string, object>;
    preTags?: string[];
    postTags?: string[];
  };
}

/**
 * Indexable document interface
 */
export interface IndexableDocument {
  id: string;
  [key: string]: unknown;
}

/**
 * Post search document
 */
export interface PostSearchDocument {
  id: string;
  title: string;
  content: string;
  excerpt?: string;
  locale: string;
  tags: string[];
  authorId: string;
  authorUsername: string;
  roadmapId?: string;
  nodeId?: string;
  status: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Roadmap search document
 */
export interface RoadmapSearchDocument {
  id: string;
  type: string;
  titleEn: string;
  titleRu: string;
  descriptionEn: string;
  descriptionRu: string;
  version: number;
  totalNodes: number;
  isPublished: boolean;
  createdAt: string;
}
