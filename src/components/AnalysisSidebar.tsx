import { useState } from 'react';
import { Sparkles, Activity, BarChart3, TrendingUp, Radar } from 'lucide-react';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Slider } from './ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface AnalysisSidebarProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  onSettingsChange?: (settings: any) => void;
}

export function AnalysisSidebar({ 
  activeTab = 'fft',
  onTabChange,
  onSettingsChange
}: AnalysisSidebarProps) {
  const [fftWindow, setFftWindow] = useState('hanning');
  const [fftSamples, setFftSamples] = useState(512);
  const [correlationLag, setCorrelationLag] = useState(100);

  const handleTabChange = (tab: string) => {
    if (onTabChange) onTabChange(tab);
  };

  const handleSettingChange = (setting: string, value: any) => {
    if (onSettingsChange) {
      onSettingsChange({ [setting]: value });
    }
  };

  return (
    <div className="h-full flex flex-col bg-[--nexus-black]">
      <div className="p-3 border-b border-[--nexus-border]">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={14} className="text-[--nexus-cyan]" />
          <h3 className="text-xs text-[--nexus-text-secondary]">Analysis Tools</h3>
        </div>
        <p className="text-[10px] text-[#858585]">
          Real-time mathematical analysis
        </p>
      </div>

      <div className="border-b border-[--nexus-border] px-3 pt-2">
        <div className="flex gap-1 pb-2">
          <button
            onClick={() => handleTabChange('fft')}
            className={`px-2 py-1 text-[10px] rounded transition-colors ${
              activeTab === 'fft' 
                ? 'bg-[--nexus-cyan] text-black' 
                : 'text-[#858585] hover:text-[--nexus-text-primary]'
            }`}
          >
            <Activity size={10} className="inline mr-1" />
            FFT
          </button>
          <button
            onClick={() => handleTabChange('stats')}
            className={`px-2 py-1 text-[10px] rounded transition-colors ${
              activeTab === 'stats' 
                ? 'bg-[--nexus-cyan] text-black' 
                : 'text-[#858585] hover:text-[--nexus-text-primary]'
            }`}
          >
            <BarChart3 size={10} className="inline mr-1" />
            Stats
          </button>
          <button
            onClick={() => handleTabChange('correlation')}
            className={`px-2 py-1 text-[10px] rounded transition-colors ${
              activeTab === 'correlation' 
                ? 'bg-[--nexus-cyan] text-black' 
                : 'text-[#858585] hover:text-[--nexus-text-primary]'
            }`}
          >
            <TrendingUp size={10} className="inline mr-1" />
            Corr
          </button>
          <button
            onClick={() => handleTabChange('phase')}
            className={`px-2 py-1 text-[10px] rounded transition-colors ${
              activeTab === 'phase' 
                ? 'bg-[--nexus-cyan] text-black' 
                : 'text-[#858585] hover:text-[--nexus-text-primary]'
            }`}
          >
            <Radar size={10} className="inline mr-1" />
            Phase
          </button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        {activeTab === 'fft' && (
          <div className="p-4 space-y-4">
            <div className="space-y-2">
              <Label className="text-xs text-[--nexus-text-secondary]">Window Function</Label>
              <Select value={fftWindow} onValueChange={(v) => {
                setFftWindow(v);
                handleSettingChange('fftWindow', v);
              }}>
                <SelectTrigger className="h-7 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hanning" className="text-xs">Hanning</SelectItem>
                  <SelectItem value="hamming" className="text-xs">Hamming</SelectItem>
                  <SelectItem value="blackman" className="text-xs">Blackman</SelectItem>
                  <SelectItem value="rectangular" className="text-xs">Rectangular</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-[--nexus-text-secondary]">
                FFT Size: {fftSamples}
              </Label>
              <Slider
                value={[fftSamples]}
                onValueChange={([val]) => {
                  setFftSamples(val);
                  handleSettingChange('fftSamples', val);
                }}
                min={128}
                max={2048}
                step={128}
              />
            </div>

            <Separator className="bg-[--nexus-border]" />

            <div className="p-2 bg-[--nexus-dark] rounded text-[10px] space-y-1">
              <div className="text-[--nexus-text-secondary] mb-1">FFT Info</div>
              <div className="text-[#858585]">
                • Identifies dominant frequencies
              </div>
              <div className="text-[#858585]">
                • Window reduces spectral leakage
              </div>
              <div className="text-[#858585]">
                • Higher samples = better resolution
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="p-4 space-y-4">
            <div className="p-2 bg-[--nexus-dark] rounded text-[10px] space-y-1">
              <div className="text-[--nexus-text-secondary] mb-1">Statistical Moments</div>
              <div className="text-[#858585]">
                • Mean: Central tendency
              </div>
              <div className="text-[#858585]">
                • Variance: Spread measure
              </div>
              <div className="text-[#858585]">
                • Skewness: Asymmetry (0 = symmetric)
              </div>
              <div className="text-[#858585]">
                • Kurtosis: Tail weight (3 = normal)
              </div>
            </div>

            <Separator className="bg-[--nexus-border]" />

            <div className="p-2 bg-[--nexus-surface] rounded text-[10px] text-[--nexus-cyan]">
              Real-time statistics computed from field values across entire domain
            </div>
          </div>
        )}

        {activeTab === 'correlation' && (
          <div className="p-4 space-y-4">
            <div className="space-y-2">
              <Label className="text-xs text-[--nexus-text-secondary]">
                Maximum Lag: {correlationLag}
              </Label>
              <Slider
                value={[correlationLag]}
                onValueChange={([val]) => {
                  setCorrelationLag(val);
                  handleSettingChange('correlationLag', val);
                }}
                min={10}
                max={500}
                step={10}
              />
            </div>

            <Separator className="bg-[--nexus-border]" />

            <div className="p-2 bg-[--nexus-dark] rounded text-[10px] space-y-1">
              <div className="text-[--nexus-text-secondary] mb-1">Correlation Info</div>
              <div className="text-[#858585]">
                • Measures spatial/temporal similarity
              </div>
              <div className="text-[#858585]">
                • Range: -1 (anti-corr) to +1 (corr)
              </div>
              <div className="text-[#858585]">
                • Decay indicates characteristic scale
              </div>
            </div>
          </div>
        )}

        {activeTab === 'phase' && (
          <div className="p-4 space-y-4">
            <div className="p-2 bg-[--nexus-dark] rounded text-[10px] space-y-1">
              <div className="text-[--nexus-text-secondary] mb-1">Phase Space</div>
              <div className="text-[#858585]">
                • Visualizes dynamical system state
              </div>
              <div className="text-[#858585]">
                • Trajectories reveal attractors
              </div>
              <div className="text-[#858585]">
                • Closed loops = periodic orbits
              </div>
              <div className="text-[#858585]">
                • Spirals = damped/growing
              </div>
            </div>
          </div>
        )}
      </ScrollArea>

      <div className="p-3 border-t border-[--nexus-border]">
        <p className="text-[10px] text-[#858585] text-center">
          View plots in center panel →
        </p>
      </div>
    </div>
  );
}
