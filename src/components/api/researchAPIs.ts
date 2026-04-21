/**
 * Research API Integration Module
 * 
 * This file contains helper functions to integrate with various research APIs.
 * Replace mock implementations with actual API calls for production use.
 * 
 * Required API Keys (store in .env):
 * - ARXIV_API_KEY (optional, no key required for basic access)
 * - PUBMED_API_KEY (E-utilities API key from NCBI)
 * - CROSSREF_API_KEY (optional, but recommended for higher rate limits)
 */

export interface Paper {
  id: string;
  title: string;
  authors: string[];
  abstract: string;
  published: string;
  journal?: string;
  doi?: string;
  url?: string;
  categories?: string[];
  pdfUrl?: string;
}

/**
 * arXiv API Integration
 * Docs: http://export.arxiv.org/api_help/docs/user-manual.html
 */
export async function searchArxiv(query: string, maxResults: number = 10): Promise<Paper[]> {
  const baseUrl = 'http://export.arxiv.org/api/query';
  const params = new URLSearchParams({
    search_query: `all:${query}`,
    start: '0',
    max_results: maxResults.toString(),
    sortBy: 'relevance',
    sortOrder: 'descending',
  });

  try {
    const response = await fetch(`${baseUrl}?${params}`);
    const xmlText = await response.text();
    
    // Parse XML response (simplified - use a proper XML parser in production)
    // const parser = new DOMParser();
    // const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
    
    // For now, return mock data
    // TODO: Implement proper XML parsing
    return generateMockResults('arxiv', query, maxResults);
  } catch (error) {
    console.error('arXiv API error:', error);
    throw error;
  }
}

/**
 * PubMed E-utilities API Integration
 * Docs: https://www.ncbi.nlm.nih.gov/books/NBK25501/
 */
export async function searchPubMed(query: string, maxResults: number = 10): Promise<Paper[]> {
  const apiKey = process.env.PUBMED_API_KEY || '';
  const searchUrl = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi';
  const fetchUrl = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi';
  
  try {
    // Step 1: Search for PMIDs
    const searchParams = new URLSearchParams({
      db: 'pubmed',
      term: query,
      retmax: maxResults.toString(),
      retmode: 'json',
      ...(apiKey && { api_key: apiKey }),
    });
    
    const searchResponse = await fetch(`${searchUrl}?${searchParams}`);
    const searchData = await searchResponse.json();
    
    if (!searchData.esearchresult?.idlist?.length) {
      return [];
    }
    
    // Step 2: Fetch details for PMIDs
    const ids = searchData.esearchresult.idlist.join(',');
    const fetchParams = new URLSearchParams({
      db: 'pubmed',
      id: ids,
      retmode: 'xml',
      ...(apiKey && { api_key: apiKey }),
    });
    
    const fetchResponse = await fetch(`${fetchUrl}?${fetchParams}`);
    const xmlText = await fetchResponse.text();
    
    // TODO: Parse XML response properly
    return generateMockResults('pubmed', query, maxResults);
  } catch (error) {
    console.error('PubMed API error:', error);
    throw error;
  }
}

/**
 * CrossRef API Integration
 * Docs: https://api.crossref.org/swagger-ui/index.html
 */
export async function searchCrossRef(query: string, maxResults: number = 10): Promise<Paper[]> {
  const baseUrl = 'https://api.crossref.org/works';
  const params = new URLSearchParams({
    query: query,
    rows: maxResults.toString(),
    select: 'DOI,title,author,abstract,published,container-title',
  });

  try {
    const response = await fetch(`${baseUrl}?${params}`, {
      headers: {
        'User-Agent': 'VoidNexus/1.0 (mailto:your-email@example.com)', // Required by CrossRef
      },
    });
    
    const data = await response.json();
    
    if (!data.message?.items) {
      return [];
    }
    
    // Transform CrossRef format to our Paper format
    return data.message.items.map((item: any) => ({
      id: item.DOI || Math.random().toString(),
      title: Array.isArray(item.title) ? item.title[0] : item.title,
      authors: (item.author || []).map((a: any) => `${a.family}, ${a.given}`),
      abstract: item.abstract || 'Abstract not available',
      published: formatCrossRefDate(item.published),
      journal: Array.isArray(item['container-title']) 
        ? item['container-title'][0] 
        : item['container-title'],
      doi: item.DOI,
      url: item.URL || `https://doi.org/${item.DOI}`,
    }));
  } catch (error) {
    console.error('CrossRef API error:', error);
    throw error;
  }
}

/**
 * Helper: Format CrossRef date
 */
function formatCrossRefDate(dateObj: any): string {
  if (!dateObj || !dateObj['date-parts']) return 'Unknown';
  
  const parts = dateObj['date-parts'][0];
  if (!parts) return 'Unknown';
  
  const [year, month, day] = parts;
  return `${year || '????'}-${String(month || 1).padStart(2, '0')}-${String(day || 1).padStart(2, '0')}`;
}

/**
 * Mock data generator for development
 */
function generateMockResults(source: string, query: string, count: number): Paper[] {
  const categories = [
    'physics.comp-ph',
    'math-ph',
    'quant-ph',
    'cond-mat.stat-mech',
    'nlin.CD',
  ];
  
  const journals = [
    'Physical Review Letters',
    'Nature Physics',
    'Journal of Computational Physics',
    'Communications in Mathematical Physics',
    'Chaos',
  ];

  return Array.from({ length: count }, (_, i) => {
    const year = 2024 - Math.floor(i / 2);
    const month = ((i % 12) + 1).toString().padStart(2, '0');
    const day = Math.floor(Math.random() * 28 + 1).toString().padStart(2, '0');
    
    return {
      id: `${source}-${Date.now()}-${i}`,
      title: `${query}: A ${source === 'arxiv' ? 'Computational' : 'Experimental'} Study of Metriplectic Dynamics ${i + 1}`,
      authors: [
        'Smith, J. A.',
        'Doe, A. B.',
        'Johnson, C. D.',
        'Williams, E. F.',
      ].slice(0, Math.floor(Math.random() * 3) + 2),
      abstract: `This paper presents a comprehensive analysis of ${query} within the framework of metriplectic dynamics and Klein-Gordon reaction-diffusion systems. We demonstrate novel conservation laws and degeneracy conditions that govern the evolution of complex field configurations. Our results have implications for quantum field theory, statistical mechanics, and computational physics. The methodology employs advanced numerical techniques including spectral methods and adaptive mesh refinement.`,
      published: `${year}-${month}-${day}`,
      journal: source === 'pubmed' || source === 'crossref' ? journals[i % journals.length] : undefined,
      doi: `10.${1000 + Math.floor(Math.random() * 9000)}/${source}.${year}.${i + 1000}`,
      url: `https://${source}.org/abs/${year}${month}${day}.${1000 + i}`,
      categories: source === 'arxiv' ? [categories[i % categories.length], categories[(i + 1) % categories.length]] : undefined,
      pdfUrl: source === 'arxiv' ? `https://arxiv.org/pdf/${year}${month}${day}.${1000 + i}.pdf` : undefined,
    };
  });
}

/**
 * Unified search across all sources
 */
export async function searchAll(query: string, maxResults: number = 10): Promise<{
  arxiv: Paper[];
  pubmed: Paper[];
  crossref: Paper[];
}> {
  try {
    const [arxiv, pubmed, crossref] = await Promise.allSettled([
      searchArxiv(query, maxResults),
      searchPubMed(query, maxResults),
      searchCrossRef(query, maxResults),
    ]);

    return {
      arxiv: arxiv.status === 'fulfilled' ? arxiv.value : [],
      pubmed: pubmed.status === 'fulfilled' ? pubmed.value : [],
      crossref: crossref.status === 'fulfilled' ? crossref.value : [],
    };
  } catch (error) {
    console.error('Search all error:', error);
    throw error;
  }
}

/**
 * Rate limiting helper
 */
export class RateLimiter {
  private queue: Array<() => Promise<any>> = [];
  private running = 0;
  
  constructor(
    private maxConcurrent: number = 3,
    private minDelay: number = 1000
  ) {}
  
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    while (this.running >= this.maxConcurrent) {
      await new Promise(resolve => setTimeout(resolve, this.minDelay));
    }
    
    this.running++;
    try {
      const result = await fn();
      await new Promise(resolve => setTimeout(resolve, this.minDelay));
      return result;
    } finally {
      this.running--;
    }
  }
}

/**
 * Cache helper for API responses
 */
export class APICache {
  private cache = new Map<string, { data: any; timestamp: number }>();
  
  constructor(private ttl: number = 5 * 60 * 1000) {} // 5 minutes default
  
  get<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (!cached) return null;
    
    if (Date.now() - cached.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return cached.data as T;
  }
  
  set(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }
  
  clear(): void {
    this.cache.clear();
  }
}

// Export singleton instances
export const rateLimiter = new RateLimiter();
export const apiCache = new APICache();
