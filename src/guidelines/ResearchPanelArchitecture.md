# Research Panel Architecture

## Overview

Research-grade panels in Void Nexus follow a **split-panel architecture** where each feature has TWO separate components:

1. **Sidebar Component** - Left panel with controls, settings, and configuration
2. **Main Component** - Center panel with large visualizations and data displays

This architecture ensures that:
- Controls are accessible in the sidebar
- Visualizations have maximum screen real estate in the center
- The interface remains clean and professional

---

## Architecture Pattern

### Structure

```
Feature: Data Export
├── DataExportSidebar.tsx    (left panel - configuration)
└── DataExportMain.tsx        (center panel - export history)

Feature: Convergence Analysis  
├── ConvergenceSidebar.tsx    (left panel - test results)
└── ConvergenceMain.tsx       (center panel - convergence plots)

Feature: Analysis Toolbox
├── AnalysisSidebar.tsx       (left panel - tool selection & settings)
└── AnalysisMain.tsx          (center panel - charts & visualizations)

Feature: Reproducibility
├── ReproducibilitySidebar.tsx (left panel - package configuration)
└── ReproducibilityMain.tsx    (center panel - preview & download)
```

### Component Responsibilities

#### Sidebar Components
- **Location**: Left panel (Activity Bar → Sidebar)
- **Width**: 15-30% of screen (resizable)
- **Purpose**: 
  - Configuration UI
  - Settings controls
  - Status summaries
  - Quick actions
  - Navigation between sub-features

**Example (AnalysisSidebar)**:
- Tab selection (FFT, Stats, Correlation, Phase)
- FFT window selection
- Sample size sliders
- Info cards
- "View plots in center panel →" prompt

#### Main Components
- **Location**: Center canvas (tabs)
- **Size**: Full remaining width
- **Purpose**:
  - Large visualizations (charts, plots, graphs)
  - Data tables
  - Export history
  - Preview panels
  - Download buttons

**Example (AnalysisMain)**:
- Full-size FFT power spectrum chart
- Distribution histograms
- Correlation plots
- Phase space visualizations
- Export buttons for each analysis

---

## User Flow

### Opening a Research Feature

1. **User clicks Activity Bar icon** (e.g., TrendingUp for Convergence)
2. **Sidebar opens** with ConvergenceSidebar showing test summary
3. **Center tab opens** automatically with ConvergenceMain showing plots
4. **Both panels work together**:
   - Sidebar shows test pass/fail status
   - Center shows detailed log-log convergence plots

### Example: Convergence Analysis Flow

```
1. Click TrendingUp icon in Activity Bar
   ↓
2. LEFT SIDEBAR opens:
   - Overall Status (85% tests passed)
   - Spatial Order: p = 2.003
   - R²: 0.9987
   - List of 6 convergence tests with pass/fail badges
   - "Run Convergence Study" button
   
3. CENTER TAB opens simultaneously:
   - Large spatial convergence plot (log-log)
   - Large temporal convergence plot (Richardson)
   - Export button
   
4. User can:
   - View test summaries in sidebar
   - Analyze plots in center
   - Run new studies from sidebar
   - Export data from center panel
```

---

## Implementation Details

### State Management

Research panels share state through App.tsx:

```typescript
// In App.tsx
const [exportConfig, setExportConfig] = useState<ExportConfig | null>(null);
const [reproPackageConfig, setReproPackageConfig] = useState<ReproPackageConfig | null>(null);
const [analysisTab, setAnalysisTab] = useState('fft');
```

### Sidebar → Main Communication

Sidebars trigger main panel updates through callbacks:

```typescript
// DataExportSidebar
<DataExportSidebar 
  onExport={(config) => {
    setExportConfig(config);  // Update shared state
    // Open/focus main tab
    openCenterTab('export-main');
  }}
/>

// DataExportMain reads shared state
<DataExportMain 
  exportConfig={exportConfig || undefined}
/>
```

### Main → Sidebar Communication

Main panels can update shared state that sidebars react to:

```typescript
// AnalysisSidebar
<AnalysisSidebar 
  activeTab={analysisTab}  // Controlled by App state
  onTabChange={setAnalysisTab}
/>

// AnalysisMain
<AnalysisMain 
  activeTab={analysisTab}  // Same shared state
/>
```

---

## Complete Feature List

| Feature | Sidebar Component | Main Component | Activity Bar Icon |
|---------|-------------------|----------------|-------------------|
| **Data Export** | DataExportSidebar | DataExportMain | Download |
| **Convergence** | ConvergenceSidebar | ConvergenceMain | TrendingUp |
| **Analysis** | AnalysisSidebar | AnalysisMain | BarChart3 |
| **Reproducibility** | ReproducibilitySidebar | ReproducibilityMain | Package |

---

## Design Principles

### 1. **Clear Separation of Concerns**
- Sidebar = Controls & Configuration
- Main = Visualization & Data
- Never mix large charts with small control panels

### 2. **Consistent UX**
- All sidebars have similar structure:
  - Header with icon & title
  - Settings area (scrollable)
  - Action button at bottom
  - "View in center panel →" prompt

- All main panels have:
  - Header with description
  - Export/download button
  - Scrollable content area
  - Large, readable visualizations

### 3. **Responsive Layout**
- Sidebars: 240-400px width
- Main panels: Use full remaining space
- All charts use ResponsiveContainer
- Text stays readable at all sizes

### 4. **Professional Aesthetics**
- Dark theme throughout
- Cyan accents for research features
- Proper spacing and padding
- Clear visual hierarchy
- Status badges for quick scanning

---

## Code Patterns

### Sidebar Template

```typescript
export function FeatureSidebar({ onAction }: Props) {
  return (
    <div className="h-full flex flex-col bg-[--nexus-black]">
      {/* Header */}
      <div className="p-3 border-b border-[--nexus-border]">
        <div className="flex items-center gap-2 mb-1">
          <Icon size={14} className="text-[--nexus-cyan]" />
          <h3 className="text-xs">Feature Name</h3>
        </div>
        <p className="text-[10px] text-[#858585]">Description</p>
      </div>

      {/* Settings */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Controls here */}
        </div>
      </ScrollArea>

      {/* Action Button */}
      <div className="p-3 border-t border-[--nexus-border]">
        <Button onClick={onAction} className="w-full">
          Action
        </Button>
        <p className="text-[10px] text-center mt-2">
          View in center panel →
        </p>
      </div>
    </div>
  );
}
```

### Main Panel Template

```typescript
export function FeatureMain({ config }: Props) {
  return (
    <div className="h-full flex flex-col bg-[--nexus-black]">
      {/* Header */}
      <div className="p-3 border-b flex justify-between">
        <div>
          <h3 className="text-xs">Feature Name</h3>
          <p className="text-[10px] text-[#858585]">Description</p>
        </div>
        <Button onClick={handleExport}>
          <Download size={12} /> Export
        </Button>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <div className="p-4">
          {/* Large visualizations here */}
        </div>
      </ScrollArea>
    </div>
  );
}
```

---

## Benefits

### For Users
✓ Clear, uncluttered interface  
✓ Maximum visualization space  
✓ Easy access to controls  
✓ Professional scientific UX  
✓ Consistent workflow across features

### For Developers
✓ Clear component boundaries  
✓ Easy to maintain  
✓ Easy to add new features  
✓ Testable in isolation  
✓ Reusable patterns

### For Research
✓ Publication-quality plots  
✓ Full provenance capture  
✓ Export-ready data  
✓ Reproducible workflows  
✓ Professional presentation

---

## Adding New Research Features

To add a new research-grade feature:

1. **Create two components**:
   ```
   /components/NewFeatureSidebar.tsx
   /components/NewFeatureMain.tsx
   ```

2. **Add Activity Bar entry**:
   ```typescript
   { id: 'new-feature', icon: Icon, label: 'New Feature', badge: 'Research' }
   ```

3. **Add state to App.tsx**:
   ```typescript
   const [newFeatureConfig, setNewFeatureConfig] = useState(null);
   ```

4. **Add sidebar case**:
   ```typescript
   {activeView === 'new-feature' && (
     <NewFeatureSidebar onAction={(config) => {
       setNewFeatureConfig(config);
       openCenterTab('new-feature-main');
     }} />
   )}
   ```

5. **Add main panel case**:
   ```typescript
   case 'new-feature-main':
     return <NewFeatureMain config={newFeatureConfig} />;
   ```

Done! The feature now follows the standard research panel architecture.

---

## Common Pitfalls to Avoid

❌ **Don't**: Put charts in the sidebar  
✓ **Do**: Keep charts in the main panel

❌ **Don't**: Put configuration controls in the main panel  
✓ **Do**: Keep controls in the sidebar

❌ **Don't**: Make monolithic components that try to do both  
✓ **Do**: Split into sidebar + main from the start

❌ **Don't**: Hardcode fixed widths  
✓ **Do**: Use responsive layouts

❌ **Don't**: Forget the "View in center →" prompt  
✓ **Do**: Guide users to the main visualization

---

## Testing Checklist

When implementing a new research feature:

- [ ] Sidebar renders correctly in left panel
- [ ] Main panel renders correctly in center tab
- [ ] Clicking Activity Bar icon opens both panels
- [ ] Sidebar controls update main panel
- [ ] Export/download works from main panel
- [ ] Layouts are responsive
- [ ] Text is readable at all sizes
- [ ] Charts use ResponsiveContainer
- [ ] Provenance is captured
- [ ] Dark theme is consistent
- [ ] Cyan accents on research features
- [ ] Status indicators work
- [ ] Keyboard navigation works
- [ ] Tooltips are helpful

---

**Last Updated**: 2024-11-09  
**Status**: Production architecture  
**Version**: 1.0
