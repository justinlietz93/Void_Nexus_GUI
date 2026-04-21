import { 
  FileCode2, 
  Settings, 
  Terminal, 
  Activity, 
  LayoutDashboard, 
  BookOpen, 
  Sparkles, 
  FolderTree,
  Download,
  TrendingUp,
  BarChart3,
  Package
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface ActivityBarProps {
  activeView: string;
  onViewChange: (view: string) => void;
}

const activities = [
  { id: 'files', icon: FolderTree, label: 'File Explorer' },
  { id: 'kernels', icon: FileCode2, label: 'Kernel Explorer' },
  { id: 'diagnostics', icon: Activity, label: 'Diagnostics' },
  { id: 'export', icon: Download, label: 'Data Export', badge: 'Research' },
  { id: 'convergence', icon: TrendingUp, label: 'Convergence Analysis', badge: 'Research' },
  { id: 'analysis', icon: BarChart3, label: 'Analysis Toolbox', badge: 'Research' },
  { id: 'reproducibility', icon: Package, label: 'Reproducibility', badge: 'Research' },
  { id: 'research', icon: BookOpen, label: 'Research API' },
  { id: 'ai-assistant', icon: Sparkles, label: 'AI Assistant' },
  { id: 'layout', icon: LayoutDashboard, label: 'Layout' },
];

export function ActivityBar({ activeView, onViewChange }: ActivityBarProps) {
  return (
    <div className="w-12 bg-[#333333] border-r border-[#2d2d2d] flex flex-col items-center py-2">
      <TooltipProvider delayDuration={300}>
        {activities.map((activity) => {
          const Icon = activity.icon;
          const isActive = activeView === activity.id;
          
          return (
            <Tooltip key={activity.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => onViewChange(activity.id)}
                  className={`
                    w-12 h-12 flex items-center justify-center
                    transition-colors relative
                    ${isActive 
                      ? 'text-[--nexus-text-primary]' 
                      : 'text-[#858585] hover:text-[--nexus-text-primary]'
                    }
                  `}
                >
                  <Icon size={24} />
                  {activity.badge && (
                    <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[--nexus-cyan]" />
                  )}
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-[--nexus-cyan]" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-[#252526] border-[#2d2d2d]">
                <p className="text-[--nexus-text-primary]">{activity.label}</p>
                {activity.badge && (
                  <p className="text-[10px] text-[--nexus-cyan] mt-0.5">{activity.badge}</p>
                )}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </TooltipProvider>
      
      <div className="flex-1" />
      
      <TooltipProvider delayDuration={300}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button className="w-12 h-12 flex items-center justify-center text-[#858585] hover:text-[--nexus-text-primary] transition-colors">
              <Terminal size={24} />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" className="bg-[#252526] border-[#2d2d2d]">
            <p className="text-[--nexus-text-primary]">Toggle Panel</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
