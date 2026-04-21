import { useState } from 'react';
import { 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2,
  RefreshCw,
  XCircle
} from 'lucide-react';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Progress } from './ui/progress';

interface ConvergenceResult {
  test: string;
  value: number;
  expected: number;
  status: 'pass' | 'warning' | 'fail';
  threshold: number;
  description: string;
}

interface ConvergenceSidebarProps {
  onRunStudy?: () => void;
  convergenceResults?: ConvergenceResult[];
  spatialSlope?: number;
  spatialR2?: number;
  temporalSlope?: number;
  lyapunov?: number;
}

export function ConvergenceSidebar({ 
  onRunStudy,
  convergenceResults = [],
  spatialSlope = 2.003,
  spatialR2 = 0.9987,
  temporalSlope = 1.998,
  lyapunov = 0.0023
}: ConvergenceSidebarProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  // Default results if none provided
  const defaultResults: ConvergenceResult[] = [
    {
      test: 'Spatial Convergence Order',
      value: spatialSlope,
      expected: 2.0,
      threshold: 1.8,
      status: spatialSlope >= 1.8 ? 'pass' : spatialSlope >= 1.5 ? 'warning' : 'fail',
      description: 'Expected ~2.0 for 2nd-order scheme'
    },
    {
      test: 'Spatial Convergence R²',
      value: spatialR2,
      expected: 0.99,
      threshold: 0.95,
      status: spatialR2 >= 0.95 ? 'pass' : spatialR2 >= 0.90 ? 'warning' : 'fail',
      description: 'Goodness of fit for log-log regression'
    },
    {
      test: 'Temporal Convergence Order',
      value: temporalSlope,
      expected: 2.0,
      threshold: 1.8,
      status: temporalSlope >= 1.8 ? 'pass' : temporalSlope >= 1.5 ? 'warning' : 'fail',
      description: 'Richardson extrapolation slope'
    },
    {
      test: 'Lyapunov Stability',
      value: lyapunov,
      expected: 0.001,
      threshold: 0.01,
      status: lyapunov <= 0.01 ? 'pass' : lyapunov <= 0.1 ? 'warning' : 'fail',
      description: 'Largest Lyapunov exponent'
    }
  ];

  const results = convergenceResults.length > 0 ? convergenceResults : defaultResults;
  const passedTests = results.filter(r => r.status === 'pass').length;
  const totalTests = results.length;
  const passRate = (passedTests / totalTests) * 100;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass': return <CheckCircle2 size={14} className="text-green-500" />;
      case 'warning': return <AlertTriangle size={14} className="text-yellow-500" />;
      case 'fail': return <XCircle size={14} className="text-red-500" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pass': return 'text-green-500';
      case 'warning': return 'text-yellow-500';
      case 'fail': return 'text-red-500';
      default: return 'text-[#858585]';
    }
  };

  const handleRunConvergenceStudy = () => {
    setIsRunning(true);
    if (onRunStudy) onRunStudy();
    setTimeout(() => {
      setIsRunning(false);
      setLastUpdate(new Date());
    }, 3000);
  };

  return (
    <div className="h-full flex flex-col bg-[--nexus-black]">
      <div className="p-3 border-b border-[--nexus-border]">
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp size={14} className="text-[--nexus-cyan]" />
          <h3 className="text-xs text-[--nexus-text-secondary]">Convergence Tests</h3>
        </div>
        <p className="text-[10px] text-[#858585]">
          Validate numerical accuracy
        </p>
      </div>

      {/* Summary Card */}
      <div className="p-4 border-b border-[--nexus-border]">
        <div className="space-y-3">
          <div>
            <div className="text-xs text-[--nexus-text-secondary] mb-2">Overall Status</div>
            <Progress value={passRate} className="h-2" />
            <div className="flex items-center justify-between mt-1">
              <span className="text-[10px] text-[#858585]">
                {passedTests}/{totalTests} tests passed
              </span>
              <span className="text-[10px] font-medium text-[--nexus-cyan]">
                {passRate.toFixed(0)}%
              </span>
            </div>
          </div>

          <Separator className="bg-[--nexus-border]" />

          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div>
              <div className="text-[#858585]">Spatial Order</div>
              <div className="text-[--nexus-text-secondary] font-medium">
                p = {spatialSlope.toFixed(3)}
              </div>
            </div>
            <div>
              <div className="text-[#858585]">R² (spatial)</div>
              <div className="text-[--nexus-text-secondary] font-medium">
                {spatialR2.toFixed(4)}
              </div>
            </div>
            <div>
              <div className="text-[#858585]">Temporal Order</div>
              <div className="text-[--nexus-text-secondary] font-medium">
                p = {temporalSlope.toFixed(3)}
              </div>
            </div>
            <div>
              <div className="text-[#858585]">Lyapunov λ</div>
              <div className="text-[--nexus-text-secondary] font-medium">
                {lyapunov.toFixed(4)}
              </div>
            </div>
          </div>

          {lastUpdate && (
            <div className="text-[10px] text-[#858585]">
              Updated: {lastUpdate.toLocaleTimeString()}
            </div>
          )}
        </div>
      </div>

      {/* Test Results */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          <div className="text-xs text-[--nexus-text-secondary] mb-2">Test Details</div>
          {results.map((result, idx) => (
            <div 
              key={idx}
              className="p-3 bg-[--nexus-dark] rounded border border-[--nexus-border]"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getStatusIcon(result.status)}
                  <span className="text-xs text-[--nexus-text-secondary]">{result.test}</span>
                </div>
                <Badge 
                  variant="outline" 
                  className={`text-[10px] h-4 px-1 ${getStatusColor(result.status)}`}
                >
                  {result.status.toUpperCase()}
                </Badge>
              </div>
              
              <div className="grid grid-cols-3 gap-2 text-[10px] mb-2">
                <div>
                  <div className="text-[#858585]">Value</div>
                  <div className="text-[--nexus-text-secondary] font-mono">
                    {result.value.toFixed(3)}
                  </div>
                </div>
                <div>
                  <div className="text-[#858585]">Expected</div>
                  <div className="text-[--nexus-text-secondary] font-mono">
                    {result.expected.toFixed(3)}
                  </div>
                </div>
                <div>
                  <div className="text-[#858585]">Threshold</div>
                  <div className="text-[--nexus-text-secondary] font-mono">
                    {result.threshold.toFixed(3)}
                  </div>
                </div>
              </div>

              <p className="text-[10px] text-[#858585] italic">
                {result.description}
              </p>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Run Button */}
      <div className="p-3 border-t border-[--nexus-border]">
        <Button 
          onClick={handleRunConvergenceStudy}
          className="w-full h-8 text-xs"
          disabled={isRunning}
        >
          <RefreshCw size={14} className={`mr-2 ${isRunning ? 'animate-spin' : ''}`} />
          {isRunning ? 'Running...' : 'Run Convergence Study'}
        </Button>
        <p className="text-[10px] text-[#858585] text-center mt-2">
          View plots in center panel →
        </p>
      </div>
    </div>
  );
}
