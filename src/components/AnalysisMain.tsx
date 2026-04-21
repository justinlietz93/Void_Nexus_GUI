import { useState, useMemo } from 'react';
import { Download } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Resizable } from 're-resizable';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  ScatterChart,
  Scatter
} from 'recharts';

interface AnalysisMainProps {
  activeTab?: string;
  fftWindow?: string;
  fftSamples?: number;
  correlationLag?: number;
}

export function AnalysisMain({ 
  activeTab = 'fft',
  fftWindow = 'hanning',
  fftSamples = 512,
  correlationLag = 100
}: AnalysisMainProps) {
  const [plotHeight, setPlotHeight] = useState(500);
  // Generate mock FFT data
  const fftData = useMemo(() => {
    const data = [];
    for (let i = 0; i < 256; i++) {
      const freq = i * 0.1;
      let amplitude = Math.exp(-freq / 10) * (Math.random() * 0.1 + 0.05);
      
      if (Math.abs(freq - 2.3) < 0.2) amplitude += 0.8;
      if (Math.abs(freq - 5.7) < 0.2) amplitude += 0.4;
      if (Math.abs(freq - 11.2) < 0.3) amplitude += 0.2;
      
      data.push({
        frequency: freq,
        power: amplitude,
        logPower: Math.log10(Math.max(amplitude, 1e-6))
      });
    }
    return data;
  }, [fftSamples]);

  // Dominant frequencies
  const dominantFrequencies = useMemo(() => {
    const sorted = [...fftData].sort((a, b) => b.power - a.power);
    return sorted.slice(0, 5);
  }, [fftData]);

  // Statistics
  const statistics = useMemo(() => {
    const values = Array.from({ length: 1000 }, () => Math.random() * 2 - 1);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    const skewness = values.reduce((a, b) => a + Math.pow((b - mean) / stdDev, 3), 0) / values.length;
    const kurtosis = values.reduce((a, b) => a + Math.pow((b - mean) / stdDev, 4), 0) / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    
    return { mean, variance, stdDev, skewness, kurtosis, min, max };
  }, []);

  // Distribution histogram
  const distributionData = useMemo(() => {
    const bins = 50;
    const data = new Array(bins).fill(0).map((_, i) => ({
      value: (i - bins / 2) / (bins / 10),
      count: 0
    }));
    
    for (let i = 0; i < 10000; i++) {
      const val = (Math.random() + Math.random() + Math.random() - 1.5) * 2;
      const binIdx = Math.floor((val + 5) / 10 * bins);
      if (binIdx >= 0 && binIdx < bins) {
        data[binIdx].count++;
      }
    }
    
    return data;
  }, []);

  // Correlation data
  const correlationData = useMemo(() => {
    const data = [];
    for (let lag = 0; lag <= correlationLag; lag++) {
      const corr = Math.exp(-lag / 20) * Math.cos(lag / 5);
      data.push({ lag, correlation: corr });
    }
    return data;
  }, [correlationLag]);

  // Phase space data
  const phaseSpaceData = useMemo(() => {
    const data = [];
    let x = 0.1;
    let v = 0;
    const dt = 0.01;
    
    for (let i = 0; i < 500; i++) {
      data.push({ position: x, velocity: v });
      const a = -x;
      v += a * dt;
      x += v * dt;
    }
    return data;
  }, []);

  const handleExport = (type: string) => {
    let exportData: any = {
      timestamp: new Date().toISOString(),
      analysisType: type
    };

    switch (type) {
      case 'fft':
        exportData.spectrum = fftData;
        exportData.dominantFrequencies = dominantFrequencies;
        break;
      case 'stats':
        exportData.statistics = statistics;
        exportData.distribution = distributionData;
        break;
      case 'correlation':
        exportData.correlationFunction = correlationData;
        break;
      case 'phase':
        exportData.phaseSpace = phaseSpaceData;
        break;
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analysis_${type}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col bg-[--nexus-black]">
      <div className="p-3 border-b border-[--nexus-border] flex items-center justify-between">
        <div>
          <h3 className="text-xs text-[--nexus-text-secondary]">
            {activeTab === 'fft' && 'Power Spectrum (FFT)'}
            {activeTab === 'stats' && 'Field Value Distribution'}
            {activeTab === 'correlation' && 'Autocorrelation Function'}
            {activeTab === 'phase' && 'Phase Space Portrait'}
          </h3>
          <p className="text-[10px] text-[#858585] mt-0.5">
            {activeTab === 'fft' && `FFT with ${fftWindow} window (${fftSamples} samples) • Drag plot borders to resize`}
            {activeTab === 'stats' && 'Histogram of field values across domain • Drag plot borders to resize'}
            {activeTab === 'correlation' && 'Spatial/temporal correlation vs. distance/lag • Drag plot borders to resize'}
            {activeTab === 'phase' && 'Position vs. Velocity (conjugate variables) • Drag plot borders to resize'}
          </p>
        </div>
        <Button 
          onClick={() => handleExport(activeTab)}
          variant="outline"
          className="h-7 text-xs"
        >
          <Download size={12} className="mr-2" />
          Export
        </Button>
      </div>

      <ScrollArea className="flex-1 h-0">
        <div className="p-4">
          {activeTab === 'fft' && (
            <div className="space-y-4">
              <Resizable
                size={{ width: '100%', height: plotHeight }}
                onResizeStop={(e, direction, ref, d) => {
                  setPlotHeight(plotHeight + d.height);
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
                  <LineChart data={fftData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#3e3e42" />
                    <XAxis 
                      dataKey="frequency" 
                      stroke="#858585"
                      tick={{ fill: '#858585', fontSize: 11 }}
                      label={{ value: 'Frequency (Hz)', position: 'insideBottom', offset: -10, fill: '#858585', fontSize: 11 }}
                    />
                    <YAxis 
                      stroke="#858585"
                      tick={{ fill: '#858585', fontSize: 11 }}
                      label={{ value: 'Power', angle: -90, position: 'insideLeft', offset: 10, fill: '#858585', fontSize: 11 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1e1e1e', 
                        border: '1px solid #3e3e42',
                        borderRadius: '4px',
                        fontSize: '11px'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="power" 
                      stroke="#14B8A6" 
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
                </div>
              </Resizable>

              <div className="grid grid-cols-5 gap-2">
                {dominantFrequencies.map((freq, idx) => (
                  <div key={idx} className="p-2 bg-[--nexus-dark] rounded border border-[--nexus-border]">
                    <div className="text-[10px] text-[#858585] mb-1">Peak {idx + 1}</div>
                    <div className="text-xs text-[--nexus-cyan] font-mono">{freq.frequency.toFixed(2)} Hz</div>
                    <div className="text-[9px] text-[#858585]">P: {freq.power.toFixed(3)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="space-y-4">
              <Resizable
                size={{ width: '100%', height: plotHeight }}
                onResizeStop={(e, direction, ref, d) => {
                  setPlotHeight(plotHeight + d.height);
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
                  <BarChart data={distributionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#3e3e42" />
                    <XAxis 
                      dataKey="value" 
                      stroke="#858585"
                      tick={{ fill: '#858585', fontSize: 11 }}
                      label={{ value: 'Field Value', position: 'insideBottom', offset: -10, fill: '#858585', fontSize: 11 }}
                    />
                    <YAxis 
                      stroke="#858585"
                      tick={{ fill: '#858585', fontSize: 11 }}
                      label={{ value: 'Count', angle: -90, position: 'insideLeft', offset: 10, fill: '#858585', fontSize: 11 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1e1e1e', 
                        border: '1px solid #3e3e42',
                        borderRadius: '4px',
                        fontSize: '11px'
                      }}
                    />
                    <Bar dataKey="count" fill="#60A5FA" />
                  </BarChart>
                </ResponsiveContainer>
                </div>
              </Resizable>

              <div className="grid grid-cols-4 gap-3">
                <div className="p-3 bg-[--nexus-dark] rounded">
                  <div className="text-[10px] text-[#858585]">Mean</div>
                  <div className="text-sm text-[--nexus-text-secondary] font-mono">{statistics.mean.toFixed(6)}</div>
                </div>
                <div className="p-3 bg-[--nexus-dark] rounded">
                  <div className="text-[10px] text-[#858585]">Std Dev</div>
                  <div className="text-sm text-[--nexus-text-secondary] font-mono">{statistics.stdDev.toFixed(6)}</div>
                </div>
                <div className="p-3 bg-[--nexus-dark] rounded">
                  <div className="text-[10px] text-[#858585]">Skewness</div>
                  <div className="text-sm text-[--nexus-text-secondary] font-mono">{statistics.skewness.toFixed(6)}</div>
                </div>
                <div className="p-3 bg-[--nexus-dark] rounded">
                  <div className="text-[10px] text-[#858585]">Kurtosis</div>
                  <div className="text-sm text-[--nexus-text-secondary] font-mono">{statistics.kurtosis.toFixed(6)}</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'correlation' && (
            <Resizable
              size={{ width: '100%', height: plotHeight }}
              onResizeStop={(e, direction, ref, d) => {
                setPlotHeight(plotHeight + d.height);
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
                <LineChart data={correlationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#3e3e42" />
                  <XAxis 
                    dataKey="lag" 
                    stroke="#858585"
                    tick={{ fill: '#858585', fontSize: 11 }}
                    label={{ value: 'Lag', position: 'insideBottom', offset: -10, fill: '#858585', fontSize: 11 }}
                  />
                  <YAxis 
                    stroke="#858585"
                    tick={{ fill: '#858585', fontSize: 11 }}
                    label={{ value: 'Correlation', angle: -90, position: 'insideLeft', offset: 10, fill: '#858585', fontSize: 11 }}
                    domain={[-1, 1]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e1e1e', 
                      border: '1px solid #3e3e42',
                      borderRadius: '4px',
                      fontSize: '11px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="correlation" 
                    stroke="#8B5CF6" 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
              </div>
            </Resizable>
          )}

          {activeTab === 'phase' && (
            <Resizable
              size={{ width: '100%', height: plotHeight }}
              onResizeStop={(e, direction, ref, d) => {
                setPlotHeight(plotHeight + d.height);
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
                    dataKey="position" 
                    stroke="#858585"
                    tick={{ fill: '#858585', fontSize: 11 }}
                    label={{ value: 'Position', position: 'insideBottom', offset: -10, fill: '#858585', fontSize: 11 }}
                  />
                  <YAxis 
                    dataKey="velocity"
                    stroke="#858585"
                    tick={{ fill: '#858585', fontSize: 11 }}
                    label={{ value: 'Velocity', angle: -90, position: 'insideLeft', offset: 10, fill: '#858585', fontSize: 11 }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e1e1e', 
                      border: '1px solid #3e3e42',
                      borderRadius: '4px',
                      fontSize: '11px'
                    }}
                  />
                  <Scatter 
                    data={phaseSpaceData} 
                    fill="#EC4899" 
                    line={{ stroke: '#EC4899', strokeWidth: 1 }}
                  />
                </ScatterChart>
              </ResponsiveContainer>
              </div>
            </Resizable>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
