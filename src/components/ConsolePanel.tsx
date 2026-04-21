import { Terminal, Info, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

interface ConsolePanelProps {
  messages: Array<{
    type: string;
    message: string;
    time: string;
  }>;
}

export function ConsolePanel({ messages }: ConsolePanelProps) {
  const getMessageIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-3.5 h-3.5 text-[--status-proven]" />;
      case 'warning':
        return <AlertTriangle className="w-3.5 h-3.5 text-[--status-active]" />;
      case 'error':
        return <XCircle className="w-3.5 h-3.5 text-[--nexus-error]" />;
      default:
        return <Info className="w-3.5 h-3.5 text-[--status-plausible]" />;
    }
  };

  const getMessageColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'text-[--status-proven]';
      case 'warning':
        return 'text-[--status-active]';
      case 'error':
        return 'text-[--nexus-error]';
      default:
        return 'text-[--nexus-text-secondary]';
    }
  };

  return (
    <div className="h-full bg-[#1e1e1e] flex flex-col">

      <ScrollArea className="flex-1 bg-[--nexus-black]">
        <div className="p-2 space-y-0.5 font-mono">
          {messages.map((msg, index) => (
            <div
              key={index}
              className="flex items-start gap-2 px-2 py-1 rounded hover:bg-[--nexus-dark] transition-colors group"
            >
              <span className="text-[9px] text-[--nexus-text-dim] mt-0.5 w-14 flex-shrink-0">
                {msg.time}
              </span>
              <div className="flex-shrink-0 mt-0.5">
                {getMessageIcon(msg.type)}
              </div>
              <span className={`text-[10px] leading-relaxed flex-1 ${getMessageColor(msg.type)}`}>
                {msg.message}
              </span>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Command Input */}
      <div className="border-t border-[#2d2d2d] p-2 bg-[--nexus-dark]">
        <div className="flex items-center gap-2">
          <span className="text-[--nexus-cyan-muted] text-xs">❯</span>
          <input
            type="text"
            placeholder="Type command..."
            className="flex-1 bg-transparent text-xs text-[--nexus-text-secondary] outline-none placeholder:text-[--nexus-text-dim]"
          />
        </div>
      </div>
    </div>
  );
}
