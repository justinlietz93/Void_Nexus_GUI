import { useState, useRef, useEffect } from 'react';
import { FileCode, Save, Download, Copy, Check, RotateCcw } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { Button } from './ui/button';
import { copyToClipboard } from '../utils/clipboard';

interface CodeEditorProps {
  initialContent?: string;
  fileName?: string;
  language?: string;
  onSave?: (content: string) => void;
  readOnly?: boolean;
}

export function CodeEditor({ 
  initialContent = '', 
  fileName = 'untitled.txt',
  language = 'javascript',
  onSave,
  readOnly = false 
}: CodeEditorProps) {
  const [content, setContent] = useState(initialContent);
  const [hasChanges, setHasChanges] = useState(false);
  const [lineNumbers, setLineNumbers] = useState<number[]>([1]);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setContent(initialContent);
    updateLineNumbers(initialContent);
  }, [initialContent]);

  const updateLineNumbers = (text: string) => {
    const lines = text.split('\n').length;
    setLineNumbers(Array.from({ length: lines }, (_, i) => i + 1));
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    setHasChanges(newContent !== initialContent);
    updateLineNumbers(newContent);
  };

  const handleSave = () => {
    if (onSave) {
      onSave(content);
      setHasChanges(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    const success = await copyToClipboard(content);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      alert('Failed to copy to clipboard. Please select and copy manually.');
    }
  };

  const handleReset = () => {
    setContent(initialContent);
    setHasChanges(false);
    updateLineNumbers(initialContent);
  };

  const handleTab = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target as HTMLTextAreaElement;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newContent = content.substring(0, start) + '  ' + content.substring(end);
      setContent(newContent);
      setHasChanges(true);
      
      // Set cursor position after tab
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      }, 0);
    }
  };

  const getLanguageIcon = () => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'js':
      case 'jsx':
      case 'ts':
      case 'tsx':
        return '📜';
      case 'py':
        return '🐍';
      case 'cpp':
      case 'c':
      case 'h':
        return '⚙️';
      case 'json':
        return '📋';
      case 'md':
        return '📝';
      default:
        return '📄';
    }
  };

  return (
    <div className="h-full bg-[#1e1e1e] flex flex-col">
      {/* Editor Header */}
      <div className="h-9 bg-[#252526] border-b border-[--nexus-border] flex items-center justify-between px-3 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-sm">{getLanguageIcon()}</span>
          <span className="text-xs text-[--nexus-text-secondary]">{fileName}</span>
          {hasChanges && (
            <span className="text-[10px] text-[--nexus-cyan]">● Modified</span>
          )}
        </div>
        
        <div className="flex items-center gap-1">
          {hasChanges && (
            <Button
              onClick={handleReset}
              className="h-6 px-2 text-xs bg-[#1e1e1e] hover:bg-[#2a2d2e] text-[#858585] hover:text-[--nexus-text-primary]"
              title="Reset to original"
            >
              <RotateCcw size={12} />
            </Button>
          )}
          
          <Button
            onClick={handleCopy}
            className="h-6 px-2 text-xs bg-[#1e1e1e] hover:bg-[#2a2d2e] text-[#858585] hover:text-[--nexus-text-primary]"
            title="Copy to clipboard"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
          </Button>
          
          <Button
            onClick={handleDownload}
            className="h-6 px-2 text-xs bg-[#1e1e1e] hover:bg-[#2a2d2e] text-[#858585] hover:text-[--nexus-text-primary]"
            title="Download file"
          >
            <Download size={12} />
          </Button>
          
          {onSave && !readOnly && (
            <Button
              onClick={handleSave}
              disabled={!hasChanges}
              className="h-6 px-3 text-xs bg-[--nexus-cyan] hover:bg-[--nexus-cyan]/90 text-[#1e1e1e] disabled:opacity-50 disabled:cursor-not-allowed"
              title="Save changes"
            >
              <Save size={12} className="mr-1" />
              Save
            </Button>
          )}
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Line Numbers */}
        <div className="w-12 bg-[#1e1e1e] border-r border-[#3e3e42] overflow-hidden shrink-0">
          <ScrollArea className="h-full">
            <div className="py-2 text-right pr-2 font-mono text-xs text-[#858585] select-none">
              {lineNumbers.map((num) => (
                <div key={num} className="leading-[1.5] h-[21px]">
                  {num}
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Text Editor */}
        <div className="flex-1 relative overflow-hidden">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleChange}
            onKeyDown={handleTab}
            readOnly={readOnly}
            spellCheck={false}
            className="w-full h-full p-2 bg-[#1e1e1e] text-[--nexus-text-secondary] font-mono text-xs leading-[1.5] resize-none focus:outline-none overflow-auto"
            style={{
              tabSize: 2,
              MozTabSize: 2,
            }}
          />
        </div>
      </div>

      {/* Status Bar */}
      <div className="h-6 bg-[#252526] border-t border-[--nexus-border] flex items-center justify-between px-3 text-[10px] text-[#858585] shrink-0">
        <div className="flex items-center gap-3">
          <span>Line {content.slice(0, textareaRef.current?.selectionStart).split('\n').length}</span>
          <span>Col {(textareaRef.current?.selectionStart || 0) - content.lastIndexOf('\n', (textareaRef.current?.selectionStart || 0) - 1)}</span>
          <span>{content.split('\n').length} lines</span>
        </div>
        <div className="flex items-center gap-3">
          <span>{content.length} characters</span>
          <span>{language.toUpperCase()}</span>
          {readOnly && <span>Read-Only</span>}
        </div>
      </div>
    </div>
  );
}
