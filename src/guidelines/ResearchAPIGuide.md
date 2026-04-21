# Research API Integration Guide

## Overview

The Research API panel in Void Nexus provides integrated access to major scientific research databases, allowing you to search, browse, and cite papers directly within the application.

## Supported Databases

### 1. arXiv
- **Focus**: Physics, Mathematics, Computer Science, Quantitative Biology, etc.
- **Coverage**: 2+ million preprints
- **API**: Free, no authentication required
- **Best for**: Latest research, preprints, computational physics
- **Docs**: http://export.arxiv.org/api_help/docs/user-manual.html

### 2. PubMed
- **Focus**: Biomedical and life sciences literature
- **Coverage**: 35+ million citations
- **API**: NCBI E-utilities (free with API key)
- **Best for**: Medical physics, biophysics, biochemistry
- **Docs**: https://www.ncbi.nlm.nih.gov/books/NBK25501/

### 3. CrossRef
- **Focus**: Scholarly publications across all disciplines
- **Coverage**: 140+ million metadata records
- **API**: Free REST API (optional registration for higher limits)
- **Best for**: Published papers, DOI lookups, citations
- **Docs**: https://api.crossref.org/swagger-ui/index.html

## Features

### Search Functionality
- **Multi-source search**: Switch between arXiv, PubMed, and CrossRef
- **Real-time results**: Instant feedback with loading indicators
- **Relevance sorting**: Results sorted by relevance to query
- **Error handling**: Clear error messages for API failures

### Paper Details
- **Metadata display**: Title, authors, publication date, journal
- **Abstract viewing**: Full abstract in dedicated panel
- **Categories/Tags**: Subject classifications (arXiv)
- **DOI links**: Direct links to papers
- **PDF access**: Download links when available

### Actions
- **Open Paper**: View paper in browser
- **Copy Citation**: Generate and copy formatted citation
- **Add to Report**: Insert paper into active report (future feature)
- **Export**: Save search results (future feature)

## Usage

### Basic Search

1. Click the **Research API** icon in the left Activity Bar (book icon)
2. Select a database tab (arXiv, PubMed, or CrossRef)
3. Enter your search query
4. Press **Enter** or click **Search**
5. Browse results in the list
6. Click a result to view details

### Search Tips

**arXiv:**
- Use field-specific searches: `ti:metriplectic` (title), `au:Smith` (author)
- Combine with AND, OR: `Klein-Gordon AND reaction-diffusion`
- Use categories: `cat:physics.comp-ph`

**PubMed:**
- Use MeSH terms for better results
- Field tags: `[au]` author, `[ti]` title, `[mh]` MeSH
- Example: `metriplectic[ti] AND dynamics[ti]`

**CrossRef:**
- Simple keyword search
- Best for known titles or authors
- Good for DOI lookups

### Advanced Features

**Citation Format:**
```
Author1, Author2, et al. "Paper Title". Journal Name. YYYY-MM-DD. DOI: xx.xxxx/xxxxx
```

**Integration with Reports:**
- Click "Add to Report" to insert citation into active report tab
- Automatically formats bibliography
- Includes clickable DOI links

## API Configuration

### Environment Variables

Create a `.env` file in your project root:

```bash
# Optional - arXiv doesn't require authentication
ARXIV_API_KEY=

# Recommended - get from https://www.ncbi.nlm.nih.gov/account/
PUBMED_API_KEY=your_ncbi_api_key_here

# Optional - register at https://www.crossref.org/
CROSSREF_API_KEY=
CROSSREF_EMAIL=your-email@example.com
```

### Rate Limiting

Built-in rate limiting protects against API throttling:

- **arXiv**: 1 request/second (built-in limiter)
- **PubMed**: 3 requests/second (10/sec with API key)
- **CrossRef**: No strict limit (polite pool recommended)

Configure in `researchAPIs.ts`:
```typescript
const rateLimiter = new RateLimiter(
  maxConcurrent: 3,  // Max parallel requests
  minDelay: 1000     // Min delay between requests (ms)
);
```

### Caching

API responses are cached to reduce redundant requests:

- **Default TTL**: 5 minutes
- **Storage**: In-memory Map (cleared on reload)
- **Cache key**: `${source}-${query}`

Configure in `researchAPIs.ts`:
```typescript
const apiCache = new APICache(
  ttl: 5 * 60 * 1000  // Time to live in milliseconds
);
```

## Implementation Details

### File Structure

```
components/
├── ResearchAPIPanel.tsx       # Main UI component
└── api/
    └── researchAPIs.ts        # API integration logic
```

### API Functions

```typescript
// Individual source searches
await searchArxiv(query: string, maxResults: number): Promise<Paper[]>
await searchPubMed(query: string, maxResults: number): Promise<Paper[]>
await searchCrossRef(query: string, maxResults: number): Promise<Paper[]>

// Search all sources simultaneously
await searchAll(query: string, maxResults: number): Promise<{
  arxiv: Paper[];
  pubmed: Paper[];
  crossref: Paper[];
}>
```

### Paper Interface

```typescript
interface Paper {
  id: string;           // Unique identifier
  title: string;        // Paper title
  authors: string[];    // List of authors
  abstract: string;     // Full abstract
  published: string;    // Publication date (YYYY-MM-DD)
  journal?: string;     // Journal name (if applicable)
  doi?: string;         // Digital Object Identifier
  url?: string;         // Link to paper
  categories?: string[]; // Subject categories (arXiv)
  pdfUrl?: string;      // Direct PDF link (if available)
}
```

## Production Deployment

### Step 1: API Keys

1. **PubMed**: Register at https://www.ncbi.nlm.nih.gov/account/
2. **CrossRef**: Optional, register at https://www.crossref.org/services/metadata-delivery/
3. Add keys to environment variables

### Step 2: XML Parsing

Replace mock implementations with real parsers:

```typescript
// Install xml parser
npm install fast-xml-parser

// In researchAPIs.ts
import { XMLParser } from 'fast-xml-parser';

const parser = new XMLParser();
const xmlDoc = parser.parse(xmlText);
```

### Step 3: Error Handling

Implement robust error handling:

```typescript
try {
  const results = await searchArxiv(query);
  setResults(results);
} catch (error) {
  if (error.response?.status === 429) {
    setError('Rate limit exceeded. Please wait.');
  } else if (error.response?.status === 503) {
    setError('Service temporarily unavailable.');
  } else {
    setError('Search failed. Please try again.');
  }
}
```

### Step 4: CORS Proxy (if needed)

Some APIs may require a CORS proxy for browser requests:

```typescript
const PROXY_URL = 'https://your-proxy.com/';
const API_URL = 'https://api.crossref.org/works';

fetch(`${PROXY_URL}${API_URL}?query=${query}`)
```

Or use a backend API route to avoid CORS issues.

## Common Issues

### Issue: No results returned
**Solution**: Check query syntax for specific API. Use simpler keywords.

### Issue: Rate limit errors
**Solution**: Reduce search frequency. Use API keys. Implement backoff.

### Issue: CORS errors
**Solution**: Use CORS proxy or backend API route.

### Issue: Incomplete metadata
**Solution**: Some papers have limited metadata. Use DOI to fetch from multiple sources.

### Issue: Slow searches
**Solution**: Reduce maxResults. Implement pagination. Use caching.

## Future Enhancements

### Planned Features

1. **Advanced Filters**
   - Date range
   - Author filtering
   - Category/subject filtering
   - Journal filtering

2. **Export Options**
   - BibTeX format
   - RIS format
   - EndNote XML
   - CSV export

3. **Saved Searches**
   - Save frequent queries
   - Search history
   - Bookmarked papers

4. **Collections**
   - Create paper collections
   - Tag and organize papers
   - Share collections

5. **Integration**
   - Auto-insert into reports
   - Generate bibliographies
   - Link to simulation data
   - Mendeley/Zotero sync

6. **Notifications**
   - Alert for new papers
   - Citation alerts
   - Author following

## Best Practices

### Search Strategy

1. **Start broad, then narrow**: Begin with general terms, refine based on results
2. **Use field tags**: Leverage field-specific search syntax
3. **Check multiple sources**: Different databases have different coverage
4. **Save good queries**: Document successful search patterns

### Citation Management

1. **Always verify metadata**: Check author names, dates, DOIs
2. **Use DOI when available**: Most reliable identifier
3. **Keep local copies**: Don't rely solely on API access
4. **Attribute properly**: Follow citation guidelines for your field

### Performance

1. **Use caching**: Enable cache for repeated queries
2. **Limit results**: Request only what you need
3. **Batch requests**: Use searchAll for comprehensive results
4. **Monitor rate limits**: Track API usage

## Support and Resources

### API Documentation
- arXiv: http://export.arxiv.org/api_help/
- PubMed: https://www.ncbi.nlm.nih.gov/home/develop/api/
- CrossRef: https://www.crossref.org/documentation/

### Community
- GitHub Issues: Report bugs and request features
- Discord/Slack: Get help from community
- Documentation: Check guides and examples

### Contact
For API-specific issues, contact the respective service providers.
For Void Nexus integration issues, file a GitHub issue.

## License and Terms

### API Usage
Each API has its own terms of service:
- **arXiv**: Free for non-commercial use
- **PubMed**: Free with attribution
- **CrossRef**: Free with polite pool or API key

Always comply with rate limits and terms of service.

### Data Attribution
When using API data:
- Cite the source database
- Include DOI when available
- Follow citation guidelines
- Respect copyright on full-text content
