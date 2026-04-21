import { useEffect, useRef, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Download, Settings, Play, Pause } from 'lucide-react';

interface PlotViewProps {
  isSimulating: boolean;
  invariants: any;
  onInvariantsUpdate?: (invariants: any) => void;
}

export function PlotView({ isSimulating, invariants }: PlotViewProps) {
  const [data, setData] = useState<any[]>([]);
  const [isRecording, setIsRecording] = useState(true);
  const dataPointsRef = useRef(0);

  useEffect(() => {
    if (!isSimulating || !isRecording) return;

    const interval = setInterval(() => {
      dataPointsRef.current += 1;
      
      setData((prev) => {
        const newPoint = {
          time: dataPointsRef.current * 0.1,
          energy: invariants.energy + (Math.random() - 0.5) * 0.01,
          entropy: invariants.entropy + (Math.random() - 0.5) * 0.005,
          lyapunov: invariants.lyapunov + (Math.random() - 0.5) * 0.02,
          mass: invariants.mass + (Math.random() - 0.5) * 0.001,
        };
        
        // Keep last 200 points
        const updated = [...prev, newPoint];
        if (updated.length > 200) {
          updated.shift();
        }
        return updated;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isSimulating, isRecording, invariants]);

  const handleClearData = () => {
    setData([]);
    dataPointsRef.current = 0;
  };

  const handleExport = () => {
    const csv = [
      ['Time', 'Energy', 'Entropy', 'Lyapunov', 'Mass'].join(','),
      ...data.map(d => [d.time, d.energy, d.entropy, d.lyapunov, d.mass].join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `void_nexus_data_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full bg-[#1e1e1e] flex flex-col">
      {/* Toolbar */}
      <div className="h-9 bg-[#252526] border-b border-[--nexus-border] flex items-center justify-between px-3 shrink-0">
        <div className="flex items-center gap-3">
          <TrendingUp size={14} className="text-[--nexus-cyan-muted]" />
          <span className="text-[13px] text-[--nexus-text-secondary]">Real-time Invariants Plot</span>
          <span className="text-[11px] text-[#858585]">
            {data.length} samples
          </span>
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsRecording(!isRecording)}
            className="h-6 px-2 flex items-center gap-1.5 text-[11px] rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
            title={isRecording ? 'Pause Recording' : 'Resume Recording'}
          >
            {isRecording ? <Pause size={12} /> : <Play size={12} />}
            {isRecording ? 'Recording' : 'Paused'}
          </button>
          
          <button
            onClick={handleClearData}
            className="h-6 px-2 text-[11px] rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
          >
            Clear
          </button>
          
          <button
            onClick={handleExport}
            className="h-6 px-2 flex items-center gap-1.5 text-[11px] rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
            title="Export CSV"
          >
            <Download size={12} />
            Export
          </button>
          
          <button className="h-6 w-6 flex items-center justify-center rounded hover:bg-[#2a2d2e] transition-colors text-[#858585]">
            <Settings size={12} />
          </button>
        </div>
      </div>

      {/* Plot Area */}
      <div className="flex-1 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#3e3e42" />
            <XAxis 
              dataKey="time" 
              stroke="#858585"
              tick={{ fill: '#858585', fontSize: 11 }}
              label={{ value: 'Time (s)', position: 'insideBottom', offset: -5, fill: '#858585' }}
            />
            <YAxis 
              stroke="#858585"
              tick={{ fill: '#858585', fontSize: 11 }}
              label={{ value: 'Value', angle: -90, position: 'insideLeft', fill: '#858585' }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#252526', 
                border: '1px solid #3e3e42',
                borderRadius: 4,
                fontSize: 11
              }}
              labelStyle={{ color: '#cccccc' }}
            />
            <Legend 
              wrapperStyle={{ fontSize: 11 }}
              iconType="line"
            />
            <Line 
              type="monotone" 
              dataKey="energy" 
              stroke="#4ec9b0" 
              strokeWidth={2}
              dot={false}
              name="Energy"
            />
            <Line 
              type="monotone" 
              dataKey="entropy" 
              stroke="#ce9178" 
              strokeWidth={2}
              dot={false}
              name="Entropy"
            />
            <Line 
              type="monotone" 
              dataKey="lyapunov" 
              stroke="#c586c0" 
              strokeWidth={2}
              dot={false}
              name="Lyapunov"
            />
            <Line 
              type="monotone" 
              dataKey="mass" 
              stroke="#569cd6" 
              strokeWidth={2}
              dot={false}
              name="Mass"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
