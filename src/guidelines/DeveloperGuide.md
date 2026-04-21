# Void Nexus Developer Guide

## Architecture Overview

Void Nexus is built with a VSCode-inspired modular architecture featuring:

- **React 18** with TypeScript
- **Tailwind CSS v4** for styling
- **Shadcn/ui** component library
- **React Three Fiber** for 3D visualization
- **Recharts** for plotting
- **Custom resizable panels** for layout management

## Project Structure

```
void-nexus/
├── components/
│   ├── ActivityBar.tsx          # Left icon bar
│   ├── TabBar.tsx               # Tab management UI
│   ├── PanelContainer.tsx       # Reusable panel wrapper
│   ├── Toolbar.tsx              # Top toolbar
│   ├── StatusBar.tsx            # Bottom status bar
│   ├── CommandPalette.tsx       # Ctrl+P quick actions
│   ├── WelcomeOverlay.tsx       # First-run tutorial
│   ├── Canvas2D.tsx             # 2D simulation
│   ├── Canvas3D.tsx             # 3D simulation
│   ├── PlotView.tsx             # Real-time plotting
│   ├── ReportBuilder.tsx        # Visual document editor
│   ├── Sidebar.tsx              # Kernel explorer
│   ├── PropertiesPanel.tsx      # Right properties panel
│   ├── ConsolePanel.tsx         # Console output
│   ├── DiagnosticsPanel.tsx     # Live diagnostics
│   ├── examples/
│   │   └── EquationEditorTab.tsx # Example custom tab
│   └── ui/                      # Shadcn components
├── types/
│   └── kernels.ts               # Kernel type definitions
├── styles/
│   └── globals.css              # Global styles & tokens
├── guidelines/
│   ├── TabSystem.md             # Tab system documentation
│   └── DeveloperGuide.md        # This file
└── App.tsx                      # Main application
```

## Core Concepts

### 1. Tab System

Tabs are the primary way to organize content in the center editor area.

**Tab Interface:**
```typescript
interface Tab {
  id: string;              // Unique identifier
  title: string;           // Display name
  type: string;            // Tab type ('canvas', 'plot', 'report', etc.)
  icon?: React.ReactNode;  // Optional icon
  closable?: boolean;      // Can be closed?
  modified?: boolean;      // Show modified indicator?
}
```

**Tab State Management:**
```typescript
const [centerTabs, setCenterTabs] = useState<Tab[]>([...]);
const [activeCenterTab, setActiveCenterTab] = useState('tab-id');
```

### 2. Panel System

Panels are dockable containers that can be shown/hidden.

**Panel Types:**
- **Left Sidebar:** Kernel explorer, file tree, etc.
- **Right Sidebar:** Properties, settings, etc.
- **Bottom Panel:** Console, diagnostics, terminal
- **Center Canvas:** Multi-tab editor area

**Panel Visibility:**
```typescript
const [showSidebar, setShowSidebar] = useState(true);
const [showBottomPanel, setShowBottomPanel] = useState(true);
const [showProperties, setShowProperties] = useState(true);
```

### 3. Resizable Layout

Uses custom `ResizablePanel` components:

```typescript
<ResizablePanelGroup direction="horizontal">
  <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
    {/* Content */}
  </ResizablePanel>
  
  <ResizableHandle className="..." />
  
  <ResizablePanel defaultSize={80}>
    {/* Content */}
  </ResizablePanel>
</ResizablePanelGroup>
```

## Adding a New Tab Type

### Step 1: Create the Component

```typescript
// components/MyCustomTab.tsx
import { useState } from 'react';

interface MyCustomTabProps {
  // Your props
}

export function MyCustomTab({ }: MyCustomTabProps) {
  return (
    <div className="h-full bg-[#1e1e1e] flex flex-col">
      {/* Toolbar */}
      <div className="h-9 bg-[#252526] border-b border-[--nexus-border] flex items-center justify-between px-3 shrink-0">
        <span className="text-[13px] text-[--nexus-text-secondary]">
          My Custom Tab
        </span>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {/* Your content here */}
      </div>
    </div>
  );
}
```

### Step 2: Update Tab Type

```typescript
// In TabBar.tsx or types file
export type TabType = 'canvas' | 'plot' | 'report' | 'myCustomType';
```

### Step 3: Add to Render Function

```typescript
// In App.tsx
const renderCenterTabContent = (tabId: string) => {
  const tab = centerTabs.find(t => t.id === tabId);
  if (!tab) return null;

  switch (tab.type) {
    // ... existing cases
    
    case 'myCustomType':
      return <MyCustomTab />;
    
    default:
      return null;
  }
};
```

### Step 4: Add Creation Logic

```typescript
// In App.tsx
const handleCreateTabFromPalette = (type: TabType) => {
  let newTab: Tab;
  
  switch (type) {
    // ... existing cases
    
    case 'myCustomType':
      newTab = {
        id: `custom-${Date.now()}`,
        title: 'My Custom Tab',
        type: 'myCustomType',
        icon: <MyIcon size={14} />,
        closable: true,
      };
      break;
  }
  
  setCenterTabs([...centerTabs, newTab]);
  setActiveCenterTab(newTab.id);
};
```

### Step 5: Add to Command Palette

```typescript
// In CommandPalette.tsx
<CommandGroup heading="Create New Tab">
  {/* ... existing items */}
  
  <CommandItem
    onSelect={() => {
      onCreateTab('myCustomType');
      onOpenChange(false);
    }}
  >
    <MyIcon className="mr-2 h-4 w-4" />
    <span>New Custom Tab</span>
  </CommandItem>
</CommandGroup>
```

## Styling Guidelines

### Color Tokens

Use CSS custom properties from `globals.css`:

```css
--nexus-black: #1e1e1e;          /* Main background */
--nexus-dark: #252526;           /* Panel backgrounds */
--nexus-surface: #2d2d30;        /* Elevated surfaces */
--nexus-border: #3e3e42;         /* Borders */
--nexus-cyan: #4ec9b0;           /* Accent color */
--nexus-cyan-muted: #4ec9b080;   /* Muted accent */
--nexus-text-primary: #cccccc;   /* Primary text */
--nexus-text-secondary: #b3b3b3; /* Secondary text */
--nexus-text-tertiary: #999999;  /* Tertiary text */
--nexus-text-dim: #808080;       /* Dim text */
```

### Component Styling

**Panel Headers:**
```tsx
<div className="h-9 bg-[#252526] border-b border-[--nexus-border] flex items-center px-3">
  <span className="text-[13px] text-[--nexus-text-secondary]">Title</span>
</div>
```

**Buttons:**
```tsx
<button className="h-6 px-2 text-[11px] rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]">
  Button
</button>
```

**Tabs:**
```tsx
<div className="h-9 bg-[#252526] border-b border-[--nexus-border]">
  {/* Tab content */}
</div>
```

## State Management Patterns

### Local State

Use `useState` for component-local state:

```typescript
const [isRecording, setIsRecording] = useState(true);
const [data, setData] = useState<DataType[]>([]);
```

### Prop Drilling

Pass handlers and state down the component tree:

```typescript
<MyComponent
  value={value}
  onChange={(newValue) => setValue(newValue)}
/>
```

### Future: Context API

For deeply nested components, consider using Context:

```typescript
const VoidNexusContext = createContext<VoidNexusState>({});

export function VoidNexusProvider({ children }) {
  const [state, setState] = useState<VoidNexusState>({});
  
  return (
    <VoidNexusContext.Provider value={{ state, setState }}>
      {children}
    </VoidNexusContext.Provider>
  );
}
```

## Data Flow

### Top-Down Flow

```
App.tsx (state) 
  → Panels (props)
    → Components (props)
      → UI Elements
```

### Event Bubbling

```
UI Elements (events)
  → Components (handlers)
    → Panels (callbacks)
      → App.tsx (state updates)
```

### Example: Parameter Update

1. User changes slider in PropertiesPanel
2. `onKernelParamsChange` callback fires
3. App.tsx updates kernel state
4. New props flow to SimulationCanvas
5. Canvas re-renders with new parameters

## Performance Considerations

### Memoization

Use `React.memo` for expensive components:

```typescript
export const ExpensiveComponent = React.memo(({ data }) => {
  // Expensive rendering
}, (prevProps, nextProps) => {
  return prevProps.data === nextProps.data;
});
```

### Callback Optimization

Use `useCallback` for stable function references:

```typescript
const handleChange = useCallback((value: number) => {
  setData(prev => [...prev, value]);
}, []);
```

### Effect Dependencies

Be careful with `useEffect` dependencies:

```typescript
useEffect(() => {
  // Only run when isSimulating changes
  if (isSimulating) {
    const interval = setInterval(() => {
      // Update
    }, 100);
    return () => clearInterval(interval);
  }
}, [isSimulating]); // Don't add unnecessary deps
```

## Testing

### Component Testing

```typescript
import { render, screen } from '@testing-library/react';
import { MyComponent } from './MyComponent';

test('renders title', () => {
  render(<MyComponent title="Test" />);
  expect(screen.getByText('Test')).toBeInTheDocument();
});
```

### Integration Testing

```typescript
test('tab creation workflow', () => {
  render(<App />);
  
  // Open command palette
  userEvent.keyboard('{Control>}p');
  
  // Select option
  userEvent.click(screen.getByText('New Report'));
  
  // Verify tab created
  expect(screen.getByText('New Report')).toBeInTheDocument();
});
```

## Accessibility

### Keyboard Navigation

- All interactive elements should be keyboard accessible
- Use semantic HTML (`<button>`, `<nav>`, etc.)
- Provide `title` attributes for icon-only buttons

### ARIA Labels

```tsx
<button
  aria-label="Close panel"
  title="Close panel"
  onClick={onClose}
>
  <X size={14} />
</button>
```

### Focus Management

```typescript
const buttonRef = useRef<HTMLButtonElement>(null);

useEffect(() => {
  if (isOpen) {
    buttonRef.current?.focus();
  }
}, [isOpen]);
```

## Best Practices

### 1. Component Organization

- One component per file
- Group related components in subdirectories
- Use index files for clean imports

### 2. Type Safety

- Define interfaces for all props
- Use strict TypeScript settings
- Avoid `any` type

### 3. Performance

- Lazy load heavy components
- Virtualize long lists
- Debounce rapid updates

### 4. Code Style

- Use functional components
- Prefer hooks over class components
- Keep components focused and small
- Extract reusable logic to custom hooks

### 5. Documentation

- Comment complex logic
- Document public APIs
- Keep README up to date

## Common Patterns

### Modal Dialogs

```typescript
const [isOpen, setIsOpen] = useState(false);

<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogContent>
    {/* Content */}
  </DialogContent>
</Dialog>
```

### Loading States

```typescript
const [isLoading, setIsLoading] = useState(false);

if (isLoading) {
  return <Skeleton />;
}

return <Content />;
```

### Error Boundaries

```typescript
class ErrorBoundary extends React.Component {
  componentDidCatch(error, errorInfo) {
    console.error(error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }
    return this.props.children;
  }
}
```

## Debugging Tips

### React DevTools

- Inspect component hierarchy
- View props and state
- Profile performance

### Console Logging

```typescript
useEffect(() => {
  console.log('Component mounted');
  return () => console.log('Component unmounted');
}, []);
```

### Performance Profiling

```typescript
import { Profiler } from 'react';

<Profiler id="MyComponent" onRender={(id, phase, actualDuration) => {
  console.log(`${id} (${phase}) took ${actualDuration}ms`);
}}>
  <MyComponent />
</Profiler>
```

## Contributing

### Pull Request Process

1. Create feature branch
2. Make changes
3. Add tests
4. Update documentation
5. Submit PR

### Code Review Checklist

- [ ] TypeScript types are correct
- [ ] Components are accessible
- [ ] Performance is acceptable
- [ ] Documentation is updated
- [ ] Tests pass

## Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com)
- [Shadcn/ui](https://ui.shadcn.com)
- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)
- [Recharts](https://recharts.org)

## Support

For questions or issues:
- Check existing documentation
- Search GitHub issues
- Ask in Discord/Slack
- Create new issue with reproduction

## License

[Your License Here]
