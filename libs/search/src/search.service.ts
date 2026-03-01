import { Injectable, Inject, OnModuleInit, Logger } from '@nestjs/common';
import { Client } from '@elastic/elasticsearch';
import type { SearchModuleOptions } from './search.module';
import type { SearchResult, SearchHit, SearchOptions, IndexableDocument } from './search.interface';

@Injectable()
export class SearchService implements OnModuleInit {
  private readonly logger = new Logger(SearchService.name);
  private client: Client;
  private readonly indexPrefix: string;

  constructor(
    @Inject('SEARCH_OPTIONS') private readonly options: SearchModuleOptions,
  ) {
    this.indexPrefix = options.indexPrefix || 'devrpg';
  }

  async onModuleInit() {
    this.logger.log('Connecting to Elasticsearch...');
    this.client = new Client({
      node: this.options.url,
    });

    try {
      const health = await this.client.cluster.health({});
      this.logger.log(`Elasticsearch connected. Cluster: ${health.cluster_name}, Status: ${health.status}`);
    } catch (error) {
      this.logger.error('Failed to connect to Elasticsearch:', error);
    }
  }

  private getIndexName(name: string): string {
    return `${this.indexPrefix}-${name}`;
  }

  /**
   * Create an index with mappings
   */
  async createIndex(name: string, mappings: Record<string, unknown>): Promise<void> {
    const indexName = this.getIndexName(name);
    const exists = await this.client.indices.exists({ index: indexName });

    if (!exists) {
      await this.client.indices.create({
        index: indexName,
        body: {
          mappings,
          settings: {
            number_of_shards: 1,
            number_of_replicas: 0,
            analysis: {
              analyzer: {
                custom_analyzer: {
                  type: 'custom',
                  tokenizer: 'standard',
                  filter: ['lowercase', 'snowball'],
                },
              },
            },
          },
        },
      });
      this.logger.log(`Created index: ${indexName}`);
    }
  }

  /**
   * Index a document
   */
  async index<T extends IndexableDocument>(indexName: string, document: T): Promise<void> {
    const { id, ...body } = document;
    await this.client.index({
      index: this.getIndexName(indexName),
      id,
      body,
      refresh: true,
    });
  }

  /**
   * Bulk index documents
   */
  async bulkIndex<T extends IndexableDocument>(indexName: string, documents: T[]): Promise<void> {
    if (documents.length === 0) return;

    const operations = documents.flatMap((doc) => {
      const { id, ...body } = doc;
      return [
        { index: { _index: this.getIndexName(indexName), _id: id } },
        body,
      ];
    });

    const result = await this.client.bulk({
      body: operations,
      refresh: true,
    });

    if (result.errors) {
      this.logger.error('Bulk indexing errors:', result.items.filter((item) => item.index?.error));
    }
  }

  /**
   * Delete a document
   */
  async delete(indexName: string, id: string): Promise<void> {
    try {
      await this.client.delete({
        index: this.getIndexName(indexName),
        id,
        refresh: true,
      });
    } catch (error: unknown) {
      if ((error as { statusCode?: number }).statusCode !== 404) {
        throw error;
      }
    }
  }

  /**
   * Search documents
   */
  async search<T>(
    indexName: string,
    query: Record<string, unknown>,
    options?: SearchOptions,
  ): Promise<SearchResult<T>> {
    const response = await this.client.search<T>({
      index: this.getIndexName(indexName),
      body: {
        query,
        from: options?.from ?? 0,
        size: options?.size ?? 20,
        sort: options?.sort,
        highlight: options?.highlight,
      },
    });

    const hits: SearchHit<T>[] = response.hits.hits.map((hit) => ({
      id: hit._id as string,
      score: hit._score ?? 0,
      source: hit._source as T,
      highlight: hit.highlight as Record<string, string[]> | undefined,
    }));

    const total = typeof response.hits.total === 'number'
      ? response.hits.total
      : response.hits.total?.value ?? 0;

    return {
      hits,
      total,
      took: response.took,
      maxScore: response.hits.max_score ?? null,
    };
  }

  /**
   * Full-text search across fields
   */
  async fullTextSearch<T>(
    indexName: string,
    searchText: string,
    fields: string[],
    options?: SearchOptions & { filters?: Record<string, unknown>[] },
  ): Promise<SearchResult<T>> {
    const must: Record<string, unknown>[] = [
      {
        multi_match: {
          query: searchText,
          fields,
          type: 'best_fields',
          fuzziness: 'AUTO',
        },
      },
    ];

    const filter = options?.filters ?? [];

    const query = {
      bool: {
        must,
        filter,
      },
    };

    return this.search<T>(indexName, query, {
      ...options,
      highlight: options?.highlight ?? {
        fields: Object.fromEntries(fields.map((f) => [f, {}])),
        preTags: ['<mark>'],
        postTags: ['</mark>'],
      },
    });
  }

  /**
   * Suggest completions
   */
  async suggest(
    indexName: string,
    field: string,
    prefix: string,
    size = 5,
  ): Promise<string[]> {
    const response = await this.client.search({
      index: this.getIndexName(indexName),
      body: {
        suggest: {
          suggestions: {
            prefix,
            completion: {
              field,
              size,
              skip_duplicates: true,
            },
          },
        },
      },
    });

    const suggestions = response.suggest?.suggestions;
    if (!suggestions || !Array.isArray(suggestions)) return [];

    return suggestions
      .flatMap((s: { options?: Array<{ text: string }> }) => s.options ?? [])
      .map((opt) => opt.text);
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      const health = await this.client.cluster.health({});
      return health.status !== 'red';
    } catch {
      return false;
    }
  }

  /**
   * Get raw Elasticsearch client
   */
  getClient(): Client {
    return this.client;
  }
}
