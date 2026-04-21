import { useState } from 'react';
import { Search, BookOpen, Download, ExternalLink, Calendar, Users, FileText, Loader2 } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { searchArxiv, searchPubMed, searchCrossRef, Paper } from './api/researchAPIs';
import { copyToClipboard } from '../utils/clipboard';

interface ResearchAPIPanelProps {
  onAddToReport?: (paper: Paper) => void;
}

export function ResearchAPIPanel({ onAddToReport }: ResearchAPIPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSource, setActiveSource] = useState<'arxiv' | 'pubmed' | 'crossref'>('arxiv');
  const [results, setResults] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      let searchResults: Paper[];
      
      // Call the appropriate API based on active source
      switch (activeSource) {
        case 'arxiv':
          searchResults = await searchArxiv(searchQuery, 10);
          break;
        case 'pubmed':
          searchResults = await searchPubMed(searchQuery, 10);
          break;
        case 'crossref':
          searchResults = await searchCrossRef(searchQuery, 10);
          break;
        default:
          searchResults = [];
      }
      
      setResults(searchResults);
    } catch (err) {
      setError(`Failed to fetch results from ${activeSource}. Please try again.`);
      console.error(`${activeSource} API error:`, err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="h-full bg-[#1e1e1e] flex">
      {/* Main Search Panel */}
      <div className={`${selectedPaper ? 'w-1/2' : 'w-full'} border-r border-[--nexus-border] flex flex-col`}>
        {/* Header */}
        <div className="p-4 border-b border-[--nexus-border] shrink-0">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen size={18} className="text-[--nexus-cyan]" />
            <h2 className="text-sm font-medium text-[--nexus-text-primary]">Research API</h2>
          </div>
          
          {/* Source Tabs */}
          <Tabs value={activeSource} onValueChange={(v) => setActiveSource(v as any)} className="mb-3">
            <TabsList className="grid w-full grid-cols-3 bg-[#252526]">
              <TabsTrigger 
                value="arxiv"
                className="text-xs data-[state=active]:bg-[--nexus-cyan] data-[state=active]:text-[#1e1e1e]"
              >
                arXiv
              </TabsTrigger>
              <TabsTrigger 
                value="pubmed"
                className="text-xs data-[state=active]:bg-[--nexus-cyan] data-[state=active]:text-[#1e1e1e]"
              >
                PubMed
              </TabsTrigger>
              <TabsTrigger 
                value="crossref"
                className="text-xs data-[state=active]:bg-[--nexus-cyan] data-[state=active]:text-[#1e1e1e]"
              >
                CrossRef
              </TabsTrigger>
            </TabsList>
          </Tabs>
          
          {/* Search Input */}
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder={`Search ${activeSource}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1 bg-[#252526] border-[#3e3e42] text-[--nexus-text-secondary] text-xs"
            />
            <Button 
              onClick={handleSearch}
              disabled={isLoading || !searchQuery.trim()}
              className="bg-[--nexus-cyan] hover:bg-[--nexus-cyan]/90 text-[#1e1e1e] h-9 px-3"
            >
              {isLoading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Search size={14} />
              )}
            </Button>
          </div>
        </div>

        {/* Results */}
        <ScrollArea className="flex-1">
          {error && (
            <div className="p-4 bg-red-900/20 border border-red-500/30 rounded m-4 text-xs text-red-300">
              {error}
            </div>
          )}
          
          {results.length === 0 && !isLoading && !error && (
            <div className="flex flex-col items-center justify-center h-full text-[#858585] gap-2 px-4">
              <BookOpen size={48} className="opacity-20" />
              <p className="text-xs text-center">
                Search for papers in {activeSource}
              </p>
              <p className="text-[10px] text-center max-w-xs">
                Enter keywords related to your research and press Enter or click Search
              </p>
            </div>
          )}
          
          <div className="p-4 space-y-3">
            {results.map((paper) => (
              <div
                key={paper.id}
                onClick={() => setSelectedPaper(paper)}
                className={`
                  p-3 rounded border transition-all cursor-pointer
                  ${selectedPaper?.id === paper.id
                    ? 'border-[--nexus-cyan] bg-[--nexus-cyan]/10'
                    : 'border-[#3e3e42] hover:border-[#858585] bg-[#252526]'
                  }
                `}
              >
                <h3 className="text-xs font-medium text-[--nexus-text-primary] mb-2 line-clamp-2">
                  {paper.title}
                </h3>
                
                <div className="flex items-center gap-2 mb-2 text-[10px] text-[#858585]">
                  <Users size={10} />
                  <span className="line-clamp-1">{paper.authors.join(', ')}</span>
                </div>
                
                <div className="flex items-center gap-2 mb-2 text-[10px] text-[#858585]">
                  <Calendar size={10} />
                  <span>{paper.published}</span>
                  {paper.journal && (
                    <>
                      <span>•</span>
                      <span>{paper.journal}</span>
                    </>
                  )}
                </div>
                
                {paper.categories && (
                  <div className="flex flex-wrap gap-1">
                    {paper.categories.map((cat) => (
                      <Badge 
                        key={cat} 
                        variant="outline" 
                        className="text-[9px] px-1.5 py-0 border-[#3e3e42] text-[#858585]"
                      >
                        {cat}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
        
        {/* Footer Stats */}
        {results.length > 0 && (
          <div className="h-6 bg-[#252526] border-t border-[--nexus-border] flex items-center justify-between px-3 text-[10px] text-[#858585] shrink-0">
            <span>{results.length} results</span>
            <span>Source: {activeSource}</span>
          </div>
        )}
      </div>

      {/* Paper Detail Panel */}
      {selectedPaper && (
        <div className="w-1/2 flex flex-col bg-[#1e1e1e]">
          {/* Detail Header */}
          <div className="p-4 border-b border-[--nexus-border] shrink-0">
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-sm font-medium text-[--nexus-text-primary] flex-1 pr-4">
                {selectedPaper.title}
              </h3>
              <button
                onClick={() => setSelectedPaper(null)}
                className="text-[#858585] hover:text-[--nexus-text-primary] transition-colors"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-[#858585]">
                <Users size={12} />
                <span>{selectedPaper.authors.join(', ')}</span>
              </div>
              
              <div className="flex items-center gap-2 text-[#858585]">
                <Calendar size={12} />
                <span>{selectedPaper.published}</span>
                {selectedPaper.journal && (
                  <>
                    <span>•</span>
                    <span>{selectedPaper.journal}</span>
                  </>
                )}
              </div>
              
              {selectedPaper.doi && (
                <div className="flex items-center gap-2 text-[#858585]">
                  <FileText size={12} />
                  <span>DOI: {selectedPaper.doi}</span>
                </div>
              )}
            </div>
          </div>

          {/* Abstract */}
          <ScrollArea className="flex-1 p-4">
            <h4 className="text-xs font-medium text-[--nexus-text-secondary] mb-2">Abstract</h4>
            <p className="text-xs text-[#858585] leading-relaxed mb-4">
              {selectedPaper.abstract}
            </p>
            
            {selectedPaper.categories && (
              <>
                <h4 className="text-xs font-medium text-[--nexus-text-secondary] mb-2">Categories</h4>
                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedPaper.categories.map((cat) => (
                    <Badge 
                      key={cat} 
                      variant="outline" 
                      className="text-[10px] border-[#3e3e42] text-[--nexus-text-secondary]"
                    >
                      {cat}
                    </Badge>
                  ))}
                </div>
              </>
            )}
            
            <div className="pt-4 border-t border-[--nexus-border]">
              <h4 className="text-xs font-medium text-[--nexus-text-secondary] mb-2">API Integration Notes</h4>
              <div className="text-[10px] text-[#858585] space-y-1 bg-[#252526] p-3 rounded border border-[#3e3e42]">
                <p>• This is a mock result for demonstration</p>
                <p>• In production, integrate with actual APIs:</p>
                <p className="pl-4">- arXiv API: http://export.arxiv.org/api/query</p>
                <p className="pl-4">- PubMed E-utilities: https://www.ncbi.nlm.nih.gov/books/NBK25501/</p>
                <p className="pl-4">- CrossRef API: https://api.crossref.org/works</p>
                <p>• Add API keys in environment variables</p>
                <p>• Implement rate limiting and caching</p>
              </div>
            </div>
          </ScrollArea>

          {/* Actions */}
          <div className="p-4 border-t border-[--nexus-border] shrink-0">
            <div className="flex gap-2">
              <Button
                onClick={() => window.open(selectedPaper.url, '_blank')}
                className="flex-1 bg-[#252526] hover:bg-[#2a2d2e] text-[--nexus-text-secondary] h-8 text-xs"
              >
                <ExternalLink size={12} className="mr-1.5" />
                Open Paper
              </Button>
              
              <Button
                onClick={async () => {
                  // Download citation
                  const citation = `${selectedPaper.authors.join(', ')}. "${selectedPaper.title}". ${selectedPaper.journal || activeSource}. ${selectedPaper.published}. DOI: ${selectedPaper.doi}`;
                  await copyToClipboard(citation);
                }}
                className="flex-1 bg-[#252526] hover:bg-[#2a2d2e] text-[--nexus-text-secondary] h-8 text-xs"
              >
                <Download size={12} className="mr-1.5" />
                Copy Citation
              </Button>
              
              {onAddToReport && (
                <Button
                  onClick={() => onAddToReport(selectedPaper)}
                  className="flex-1 bg-[--nexus-cyan] hover:bg-[--nexus-cyan]/90 text-[#1e1e1e] h-8 text-xs"
                >
                  <FileText size={12} className="mr-1.5" />
                  Add to Report
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
