/**
 * DataPanel - Tabular data display for Void Nexus
 * 
 * Features:
 * - Auto-detects columns from data
 * - Sortable columns (click headers)
 * - Real-time search/filter
 * - CSV export
 * - Customizable refresh action
 * - Responsive layout
 * 
 * Use cases:
 * - Time series data from simulations
 * - Kernel parameter configurations
 * - Experiment results
 * - Any structured data
 */

import { useState, useMemo } from 'react';
import { Table2, Download, Filter, Search, RefreshCw, SortAsc, SortDesc } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';

interface DataRow {
  [key: string]: string | number | boolean;
}

interface DataPanelProps {
  data?: DataRow[];
  columns?: string[];
  title?: string;
  onRefresh?: () => void;
  onExport?: () => void;
}

export function DataPanel({ 
  data = [], 
  columns = [],
  title = 'Simulation Data',
  onRefresh,
  onExport
}: DataPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Auto-detect columns if not provided
  const detectedColumns = useMemo(() => {
    if (columns.length > 0) return columns;
    if (data.length === 0) return [];
    return Object.keys(data[0]);
  }, [data, columns]);

  // Filter data based on search term
  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    
    return data.filter(row => 
      detectedColumns.some(col => 
        String(row[col]).toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [data, searchTerm, detectedColumns]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortColumn) return filteredData;
    
    return [...filteredData].sort((a, b) => {
      const aVal = a[sortColumn];
      const bVal = b[sortColumn];
      
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
      
      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();
      
      if (sortDirection === 'asc') {
        return aStr.localeCompare(bStr);
      } else {
        return bStr.localeCompare(aStr);
      }
    });
  }, [filteredData, sortColumn, sortDirection]);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const handleExport = () => {
    if (onExport) {
      onExport();
      return;
    }

    // Default CSV export
    const csv = [
      detectedColumns.join(','),
      ...sortedData.map(row => 
        detectedColumns.map(col => {
          const val = row[col];
          // Escape commas and quotes in CSV
          if (typeof val === 'string' && (val.includes(',') || val.includes('"'))) {
            return `"${val.replace(/"/g, '""')}"`;
          }
          return val;
        }).join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '_')}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatValue = (value: string | number | boolean): string => {
    if (typeof value === 'number') {
      // Format numbers with appropriate precision
      if (Math.abs(value) < 1e-10) return '0';
      if (Math.abs(value) < 1e-3 || Math.abs(value) > 1e4) {
        return value.toExponential(4);
      }
      return value.toFixed(6);
    }
    if (typeof value === 'boolean') {
      return value ? '✓' : '✗';
    }
    return String(value);
  };

  return (
    <div className="h-full bg-[#1e1e1e] flex flex-col">
      {/* Toolbar */}
      <div className="h-9 bg-[#252526] border-b border-[--nexus-border] flex items-center justify-between px-3 shrink-0">
        <div className="flex items-center gap-3">
          <Table2 size={14} className="text-[--nexus-cyan-muted]" />
          <span className="text-[13px] text-[--nexus-text-secondary]">{title}</span>
          <span className="text-[11px] text-[#858585]">
            {sortedData.length} {sortedData.length === 1 ? 'row' : 'rows'}
            {searchTerm && ` (filtered from ${data.length})`}
          </span>
        </div>
        
        <div className="flex items-center gap-1">
          {/* Search */}
          <div className="relative">
            <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-[#858585]" />
            <Input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-6 w-40 pl-7 pr-2 text-[11px] bg-[#1e1e1e] border-[#3e3e42] text-[--nexus-text-secondary] placeholder:text-[#858585]"
            />
          </div>
          
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="h-6 px-2 flex items-center gap-1.5 text-[11px] rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
              title="Refresh Data"
            >
              <RefreshCw size={12} />
            </button>
          )}
          
          <button
            onClick={handleExport}
            className="h-6 px-2 flex items-center gap-1.5 text-[11px] rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
            title="Export CSV"
          >
            <Download size={12} />
            Export
          </button>
        </div>
      </div>

      {/* Table */}
      <ScrollArea className="flex-1">
        {data.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-[#858585] gap-2">
            <Table2 size={48} className="opacity-20" />
            <p className="text-sm">No data available</p>
            <p className="text-xs">Data will appear here when simulation is running</p>
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-[#252526] z-10">
              <tr className="border-b border-[--nexus-border]">
                {detectedColumns.map((column) => (
                  <th
                    key={column}
                    onClick={() => handleSort(column)}
                    className="text-left px-4 py-2 text-[11px] font-medium text-[--nexus-text-secondary] cursor-pointer hover:bg-[#2a2d2e] transition-colors select-none"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{column}</span>
                      {sortColumn === column && (
                        sortDirection === 'asc' 
                          ? <SortAsc size={12} className="text-[--nexus-cyan]" />
                          : <SortDesc size={12} className="text-[--nexus-cyan]" />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sortedData.map((row, rowIndex) => (
                <tr 
                  key={rowIndex}
                  className="border-b border-[#3e3e42] hover:bg-[#252526] transition-colors"
                >
                  {detectedColumns.map((column) => (
                    <td
                      key={column}
                      className="px-4 py-2 text-[11px] text-[--nexus-text-tertiary] font-mono"
                    >
                      {formatValue(row[column])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </ScrollArea>

      {/* Footer Stats */}
      {data.length > 0 && (
        <div className="h-6 bg-[#252526] border-t border-[--nexus-border] flex items-center justify-between px-3 text-[10px] text-[#858585] shrink-0">
          <div className="flex items-center gap-3">
            <span>{detectedColumns.length} columns</span>
            {sortColumn && (
              <span>Sorted by: {sortColumn} ({sortDirection})</span>
            )}
          </div>
          {searchTerm && (
            <span>Filter: "{searchTerm}"</span>
          )}
        </div>
      )}
    </div>
  );
}
