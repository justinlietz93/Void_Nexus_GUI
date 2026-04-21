# Void Nexus Architecture

## Visual Component Tree

```
App.tsx
├── Toolbar
│   ├── Panel Toggle Buttons
│   ├── Simulation Controls (Play/Pause/Reset)
│   └── Export/Settings
│
├── Main Content Area (flex)
│   ├── ActivityBar (48px fixed)
│   │   ├── Kernel Explorer Icon
│   │   ├── Diagnostics Icon
│   │   ├── Properties Icon
│   │   └── Layout Icon
│   │
│   └── ResizablePanelGroup (horizontal)
│       ├── Left Sidebar (optional, 15-30%)
│       │   └── PanelContainer
│       │       └── Sidebar (Kernel Explorer)
│       │
│       ├── Center Area (flexible)
│       │   └── ResizablePanelGroup (vertical)
│       │       ├── Tab Area (70-100%)
│       │       │   ├── TabBar
│       │       │   │   ├── Tab (Canvas)
│       │       │   │   ├── Tab (Plot)
│       │       │   │   ├── Tab (Report)
│       │       │   │   └── Add Tab Button
│       │       │   │
│       │       │   └── Tab Content
│       │       │       ├── SimulationCanvas
│       │       │       │   ├── Canvas2D
│       │       │       │   └── Canvas3D
│       │       │       ├── PlotView
│       │       │       └── ReportBuilder
│       │       │
│       │       └── Bottom Panel (optional, 15-50%)
│       │           └── Tabs
│       │               ├── ConsolePanel
│       │               └── DiagnosticsPanel
│       │
│       └── Right Sidebar (optional, 20-35%)
│           └── PanelContainer
│               └── PropertiesPanel
│                   └── Tabs
│                       ├── Kernel Params
│                       ├── Invariants
│                       └── Global Settings
│
├── StatusBar
│   ├── Simulation Status
│   ├── FPS Counter
│   ├── Active Kernels
│   ├── Time Display
│   └── Keyboard Shortcuts Hint
│
├── CommandPalette (modal, Ctrl+P)
│   ├── Tab Creation Commands
│   └── Tab Navigation
│
└── WelcomeOverlay (first run)
    └── Quick Start Guide
```

## Data Flow Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        App.tsx                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │            Application State                     │   │
│  │  • kernels: KernelInstance[]                    │   │
│  │  • selectedKernel: string | null                │   │
│  │  • isSimulating: boolean                        │   │
│  │  • simulationTime: number                       │   │
│  │  • invariants: InvariantsState                  │   │
│  │  • centerTabs: Tab[]                            │   │
│  │  • activeCenterTab: string                      │   │
│  │  • showSidebar/showPanel/showProperties         │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                           │
                           │ Props ↓
                           ▼
         ┌─────────────────────────────────────┐
         │                                     │
         ▼                                     ▼
    ┌─────────┐                          ┌──────────┐
    │ Sidebar │                          │ Canvas   │
    └─────────┘                          └──────────┘
         │                                     │
         │ Events ↑                            │ Events ↑
         │ onSelectKernel                      │ onTimeUpdate
         │ onToggleKernel                      │ onInvariantsUpdate
         │                                     │
         └─────────────────┬───────────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │ State Update │
                    └──────────────┘
                           │
                           │ Re-render ↓
                           ▼
                    All Components
```

## Component Responsibility Map

### Presentation Components (UI Only)

**TabBar**
- Display tabs
- Handle tab selection
- Show close buttons
- Drag-drop visual feedback

**PanelContainer**
- Consistent panel wrapper
- Title bar with close button
- Scrollable content area

**StatusBar**
- Display system status
- Show metrics (FPS, time, etc.)
- Provide quick actions

**ActivityBar**
- View switcher icons
- Tooltips
- Active view indicator

### Container Components (Logic + UI)

**Sidebar**
- Manage kernel list
- Handle selection
- Toggle kernel active state

**SimulationCanvas**
- View mode toggle (2D/3D)
- FPS tracking
- Simulation time updates

**PropertiesPanel**
- Parameter editing
- Form validation
- Change propagation

**PlotView**
- Data collection
- Real-time plotting
- Export functionality

**ReportBuilder**
- Element management
- Drag-drop editing
- Export reports

### Smart Components (Heavy Logic)

**Canvas2D**
- 2D simulation rendering
- User interaction (click-to-perturb)
- Performance optimization

**Canvas3D**
- 3D rendering (React Three Fiber)
- Camera controls (OrbitControls)
- Real-time updates

**ConsolePanel**
- Message filtering
- Auto-scroll
- Command input

**DiagnosticsPanel**
- Invariant monitoring
- Threshold checking
- Live updates

## State Management Strategy

### Current: Prop Drilling

```
App State
  ↓ props
Component
  ↓ props
Subcomponent
  ↑ callbacks
Component
  ↑ callbacks
App State Update
```

**Pros:**
- Simple and explicit
- Easy to debug
- Good TypeScript support

**Cons:**
- Verbose for deep trees
- Can be repetitive
- Coupling between layers

### Future: Context API

```typescript
// contexts/VoidNexusContext.tsx
interface VoidNexusState {
  kernels: KernelInstance[];
  selectedKernel: string | null;
  // ... more state
}

interface VoidNexusActions {
  selectKernel: (id: string) => void;
  toggleKernel: (id: string) => void;
  // ... more actions
}

const VoidNexusContext = createContext<{
  state: VoidNexusState;
  actions: VoidNexusActions;
} | null>(null);

export function VoidNexusProvider({ children }) {
  const [state, setState] = useState<VoidNexusState>({...});
  
  const actions: VoidNexusActions = {
    selectKernel: (id) => setState(prev => ({ ...prev, selectedKernel: id })),
    toggleKernel: (id) => setState(prev => ({
      ...prev,
      kernels: prev.kernels.map(k => 
        k.id === id ? { ...k, active: !k.active } : k
      )
    })),
    // ... more actions
  };
  
  return (
    <VoidNexusContext.Provider value={{ state, actions }}>
      {children}
    </VoidNexusContext.Provider>
  );
}

// Usage in components
function MyComponent() {
  const { state, actions } = useVoidNexus();
  return <div onClick={() => actions.selectKernel('id')}>...</div>;
}
```

### Future: State Machine (XState)

For complex workflows:

```typescript
import { createMachine, interpret } from 'xstate';

const simulationMachine = createMachine({
  id: 'simulation',
  initial: 'idle',
  states: {
    idle: {
      on: { START: 'running' }
    },
    running: {
      on: { 
        PAUSE: 'paused',
        STOP: 'idle'
      }
    },
    paused: {
      on: {
        RESUME: 'running',
        STOP: 'idle'
      }
    }
  }
});
```

## Event System

### Current: Callback Props

```typescript
interface ComponentProps {
  onEvent: (data: EventData) => void;
}

// Parent
<Component onEvent={(data) => handleEvent(data)} />

// Component
props.onEvent({ type: 'change', value: newValue });
```

### Future: Event Emitter

```typescript
import { EventEmitter } from 'events';

class VoidNexusEvents extends EventEmitter {
  emitKernelChange(kernel: KernelInstance) {
    this.emit('kernel:change', kernel);
  }
  
  onKernelChange(handler: (kernel: KernelInstance) => void) {
    this.on('kernel:change', handler);
  }
}

export const events = new VoidNexusEvents();

// Usage
events.emitKernelChange(kernel);
events.onKernelChange((kernel) => console.log(kernel));
```

## Layout System

### Resizable Panels

Built with `react-resizable-panels`:

```typescript
<ResizablePanelGroup direction="horizontal">
  <ResizablePanel 
    defaultSize={25}  // 25% of parent
    minSize={15}      // Minimum 15%
    maxSize={40}      // Maximum 40%
  >
    Content
  </ResizablePanel>
  
  <ResizableHandle /> {/* Drag handle */}
  
  <ResizablePanel>
    Content
  </ResizablePanel>
</ResizablePanelGroup>
```

**Direction:**
- `horizontal`: Side-by-side panels
- `vertical`: Top-bottom panels

**Nesting:**
- Can nest groups for complex layouts
- Each group maintains independent resize state

### Future: Layout Persistence

```typescript
// Save layout
const saveLayout = () => {
  const layout = {
    sidebarWidth: 250,
    bottomPanelHeight: 200,
    activeTabs: centerTabs.map(t => t.id),
    // ...
  };
  localStorage.setItem('void-nexus-layout', JSON.stringify(layout));
};

// Restore layout
const restoreLayout = () => {
  const saved = localStorage.getItem('void-nexus-layout');
  if (saved) {
    const layout = JSON.parse(saved);
    // Apply layout...
  }
};
```

## Performance Optimizations

### 1. React.memo for Static Components

```typescript
export const TabBar = React.memo(({ tabs, activeTab, ... }) => {
  // Only re-render when props change
}, (prev, next) => {
  return (
    prev.tabs === next.tabs &&
    prev.activeTab === next.activeTab
  );
});
```

### 2. useCallback for Event Handlers

```typescript
const handleTabChange = useCallback((tabId: string) => {
  setActiveCenterTab(tabId);
}, []); // Stable reference
```

### 3. useMemo for Expensive Calculations

```typescript
const sortedKernels = useMemo(() => {
  return kernels.sort((a, b) => a.name.localeCompare(b.name));
}, [kernels]);
```

### 4. Lazy Loading

```typescript
const ReportBuilder = lazy(() => import('./ReportBuilder'));

<Suspense fallback={<Skeleton />}>
  <ReportBuilder />
</Suspense>
```

### 5. Virtualization for Long Lists

```typescript
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={600}
  itemCount={items.length}
  itemSize={50}
>
  {({ index, style }) => (
    <div style={style}>{items[index]}</div>
  )}
</FixedSizeList>
```

## Error Handling

### Error Boundaries

```typescript
class ErrorBoundary extends React.Component {
  state = { hasError: false };
  
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  
  componentDidCatch(error, errorInfo) {
    logErrorToService(error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }
    return this.props.children;
  }
}

// Usage
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

### Try-Catch in Event Handlers

```typescript
const handleAction = async () => {
  try {
    await performAction();
  } catch (error) {
    console.error('Action failed:', error);
    showErrorToast(error.message);
  }
};
```

## Testing Strategy

### Unit Tests

- Test individual components in isolation
- Mock dependencies
- Focus on business logic

### Integration Tests

- Test component interactions
- Use real dependencies where possible
- Test user workflows

### E2E Tests

- Test complete user journeys
- Use Playwright or Cypress
- Test critical paths only

## Deployment Architecture

```
┌──────────────────────────────────────────┐
│              Static Host                  │
│         (Vercel/Netlify/etc)             │
│                                          │
│  ┌────────────────────────────────┐     │
│  │     Built React App             │     │
│  │  • index.html                   │     │
│  │  • bundle.js                    │     │
│  │  • styles.css                   │     │
│  │  • assets/                      │     │
│  └────────────────────────────────┘     │
│                                          │
│  CDN Distribution                        │
│  • Edge caching                          │
│  • Global availability                   │
│  • HTTPS                                 │
└──────────────────────────────────────────┘
```

## Security Considerations

1. **No Sensitive Data in Frontend**
   - All physics calculations are client-side
   - No API keys in code
   - No user data storage (yet)

2. **XSS Prevention**
   - React escapes by default
   - Use `dangerouslySetInnerHTML` carefully
   - Sanitize user input

3. **Dependencies**
   - Regular `npm audit`
   - Keep dependencies updated
   - Use trusted packages only

## Scalability Considerations

### Code Splitting

```typescript
const Canvas3D = lazy(() => import('./Canvas3D'));
const ReportBuilder = lazy(() => import('./ReportBuilder'));

// Load only when needed
```

### Bundle Size Optimization

- Tree-shaking unused code
- Dynamic imports for large libraries
- Compression (gzip/brotli)

### Performance Monitoring

```typescript
// Web Vitals
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

getCLS(console.log);
getFID(console.log);
getFCP(console.log);
getLCP(console.log);
getTTFB(console.log);
```

## Future Enhancements

1. **Collaboration**
   - Multi-user editing
   - Real-time sync
   - Shared workspaces

2. **Cloud Storage**
   - Save/load simulations
   - Share reports
   - Version control

3. **Plugins**
   - Custom kernels
   - Custom visualizations
   - Third-party integrations

4. **Mobile Support**
   - Responsive design
   - Touch gestures
   - Mobile-optimized UI

5. **Desktop App**
   - Electron wrapper
   - Native file access
   - Better performance
