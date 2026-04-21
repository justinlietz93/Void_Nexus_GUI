import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Resizable } from 're-resizable';

interface GridRefinementData {
  resolution: number;
  error: number;
  logRes: number;
  logError: number;
}

interface ConvergenceMainProps {
  globalParams?: {
    timeStep: number;
    spatialRes: number;
    cflFactor: number;
    tolerance: number;
  };
}

export function ConvergenceMain({ globalParams }: ConvergenceMainProps) {
  const [spatialPlotHeight, setSpatialPlotHeight] = useState(400);
  const [temporalPlotHeight, setTemporalPlotHeight] = useState(400);
  
  const defaultParams = {
    timeStep: 0.001,
    spatialRes: 128,
    cflFactor: 0.5,
    tolerance: 1e-6
  };

  const params = globalParams || defaultParams;

  // Generate spatial convergence data
  const gridRefinementData: GridRefinementData[] = useMemo(() => {
    const baseRes = [8, 16, 32, 64, 128];
    return baseRes.map(res => {
      const h = 1 / res;
      const error = 0.1 * Math.pow(h, 2) + Math.random() * 0.001;
      return {
        resolution: res,
        error: error,
        logRes: Math.log10(res),
        logError: Math.log10(error)
      };
    });
  }, []);

  // Calculate convergence slope
  const convergenceSlope = useMemo(() => {
    const n = gridRefinementData.length;
    const sumX = gridRefinementData.reduce((acc, d) => acc + d.logRes, 0);
    const sumY = gridRefinementData.reduce((acc, d) => acc + d.logError, 0);
    const sumXY = gridRefinementData.reduce((acc, d) => acc + d.logRes * d.logError, 0);
    const sumX2 = gridRefinementData.reduce((acc, d) => acc + d.logRes * d.logRes, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    
    const meanY = sumY / n;
    const ssTotal = gridRefinementData.reduce((acc, d) => acc + Math.pow(d.logError - meanY, 2), 0);
    const yPred = gridRefinementData.map(d => (slope * d.logRes + (sumY - slope * sumX) / n));
    const ssRes = gridRefinementData.reduce((acc, d, i) => acc + Math.pow(d.logError - yPred[i], 2), 0);
    const rSquared = 1 - (ssRes / ssTotal);
    
    return { slope: -slope, rSquared };
  }, [gridRefinementData]);

  // Richardson extrapolation data
  const richardsonData = useMemo(() => {
    const dt = params.timeStep;
    const timeSteps = [dt, dt / 2, dt / 4, dt / 8];
    
    return timeSteps.map(ts => {
      const error = 0.01 * Math.pow(ts, 2) + Math.random() * 0.0001;
      return {
        timeStep: ts,
        error: error,
        logTs: Math.log10(ts),
        logError: Math.log10(error)
      };
    });
  }, [params.timeStep]);

  // Temporal convergence slope
  const temporalSlope = useMemo(() => {
    const n = richardsonData.length;
    const sumX = richardsonData.reduce((acc, d) => acc + d.logTs, 0);
    const sumY = richardsonData.reduce((acc, d) => acc + d.logError, 0);
    const sumXY = richardsonData.reduce((acc, d) => acc + d.logTs * d.logError, 0);
    const sumX2 = richardsonData.reduce((acc, d) => acc + d.logTs * d.logTs, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    
    const meanY = sumY / n;
    const ssTotal = richardsonData.reduce((acc, d) => acc + Math.pow(d.logError - meanY, 2), 0);
    const yPred = richardsonData.map(d => (slope * d.logTs + (sumY - slope * sumX) / n));
    const ssRes = richardsonData.reduce((acc, d, i) => acc + Math.pow(d.logError - yPred[i], 2), 0);
    const rSquared = 1 - (ssRes / ssTotal);
    
    return { slope, rSquared };
  }, [richardsonData]);

  const handleExportResults = () => {
    const exportData = {
      timestamp: new Date().toISOString(),
      globalParams: params,
      spatialConvergence: {
        order: convergenceSlope.slope,
        rSquared: convergenceSlope.rSquared,
        data: gridRefinementData
      },
      temporalConvergence: {
        order: temporalSlope.slope,
        rSquared: temporalSlope.rSquared,
        data: richardsonData
      }
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `convergence_analysis_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col bg-[--nexus-black]">
      <div className="p-3 border-b border-[--nexus-border] flex items-center justify-between">
        <div>
          <h3 className="text-xs text-[--nexus-text-secondary]">Convergence Plots</h3>
          <p className="text-[10px] text-[#858585]">
            Spatial and temporal convergence analysis • Drag plot borders to resize
          </p>
        </div>
        <Button 
          onClick={handleExportResults}
          variant="outline"
          className="h-7 text-xs"
        >
          <Download size={12} className="mr-2" />
          Export Data
        </Button>
      </div>

      <ScrollArea className="flex-1 h-0">
        <div className="p-4 space-y-6">
          {/* Spatial Convergence Plot */}
          <div>
            <div className="mb-3">
              <h4 className="text-xs text-[--nexus-text-secondary]">
                Spatial Grid Refinement (Log-Log)
              </h4>
              <p className="text-[10px] text-[#858585] mt-1">
                Slope: <span className="text-[--nexus-cyan]">{convergenceSlope.slope.toFixed(3)}</span> | 
                R²: <span className="text-[--nexus-cyan]">{convergenceSlope.rSquared.toFixed(4)}</span> | 
                Expected: ~2.0 for 2nd-order schemes
              </p>
            </div>
            <Resizable
              size={{ width: '100%', height: spatialPlotHeight }}
              onResizeStop={(e, direction, ref, d) => {
                setSpatialPlotHeight(spatialPlotHeight + d.height);
              }}
              minHeight={250}
              maxHeight={1000}
              enable={{ top: false, right: false, bottom: true, left: false, topRight: false, bottomRight: false, bottomLeft: false, topLeft: false }}
              handleStyles={{
                bottom: {
                  background: 'transparent',
                  borderBottom: '2px solid #3e3e42',
                  height: '8px',
                  cursor: 'ns-resize',
                  bottom: 0,
                }
              }}
              handleClasses={{
                bottom: 'hover:border-[--nexus-cyan] transition-colors'
              }}
            >
              <div className="bg-[--nexus-dark] rounded p-4 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#3e3e42" />
                    <XAxis 
                      dataKey="logRes" 
                      stroke="#858585" 
                      tick={{ fill: '#858585', fontSize: 11 }}
                      label={{ value: 'log₁₀(Resolution)', position: 'insideBottom', offset: -10, fill: '#858585', fontSize: 11 }}
                    />
                    <YAxis 
                      dataKey="logError"
                      stroke="#858585" 
                      tick={{ fill: '#858585', fontSize: 11 }}
                      label={{ value: 'log₁₀(Error)', angle: -90, position: 'insideLeft', offset: 10, fill: '#858585', fontSize: 11 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1e1e1e', 
                        border: '1px solid #3e3e42',
                        borderRadius: '4px',
                        fontSize: '11px'
                      }}
                      formatter={(value: any) => value.toFixed(4)}
                    />
                    <Scatter 
                      data={gridRefinementData} 
                      fill="#14B8A6" 
                      line={{ stroke: '#14B8A6', strokeWidth: 2 }}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </Resizable>
          </div>

          {/* Temporal Convergence Plot */}
          <div>
            <div className="mb-3">
              <h4 className="text-xs text-[--nexus-text-secondary]">
                Temporal Refinement (Richardson Extrapolation)
              </h4>
              <p className="text-[10px] text-[#858585] mt-1">
                Slope: <span className="text-[--nexus-cyan]">{temporalSlope.slope.toFixed(3)}</span> | 
                R²: <span className="text-[--nexus-cyan]">{temporalSlope.rSquared.toFixed(4)}</span> | 
                Expected: ~2.0 for 2nd-order time integration
              </p>
            </div>
            <Resizable
              size={{ width: '100%', height: temporalPlotHeight }}
              onResizeStop={(e, direction, ref, d) => {
                setTemporalPlotHeight(temporalPlotHeight + d.height);
              }}
              minHeight={250}
              maxHeight={1000}
              enable={{ top: false, right: false, bottom: true, left: false, topRight: false, bottomRight: false, bottomLeft: false, topLeft: false }}
              handleStyles={{
                bottom: {
                  background: 'transparent',
                  borderBottom: '2px solid #3e3e42',
                  height: '8px',
                  cursor: 'ns-resize',
                  bottom: 0,
                }
              }}
              handleClasses={{
                bottom: 'hover:border-[--nexus-cyan] transition-colors'
              }}
            >
              <div className="bg-[--nexus-dark] rounded p-4 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#3e3e42" />
                    <XAxis 
                      dataKey="logTs" 
                      stroke="#858585" 
                      tick={{ fill: '#858585', fontSize: 11 }}
                      label={{ value: 'log₁₀(Time Step)', position: 'insideBottom', offset: -10, fill: '#858585', fontSize: 11 }}
                    />
                    <YAxis 
                      dataKey="logError"
                      stroke="#858585" 
                      tick={{ fill: '#858585', fontSize: 11 }}
                      label={{ value: 'log₁₀(Error)', angle: -90, position: 'insideLeft', offset: 10, fill: '#858585', fontSize: 11 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1e1e1e', 
                        border: '1px solid #3e3e42',
                        borderRadius: '4px',
                        fontSize: '11px'
                      }}
                      formatter={(value: any) => value.toFixed(4)}
                    />
                    <Scatter 
                      data={richardsonData} 
                      fill="#60A5FA" 
                      line={{ stroke: '#60A5FA', strokeWidth: 2 }}
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </Resizable>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
