# Void Nexus Tab System Documentation

## Overview
The Void Nexus interface now features a comprehensive tab and docking system inspired by VSCode, allowing users to organize multiple views and documents in a flexible workspace.

## Tab Types

### 1. **Simulation Canvas** (`canvas`)
- Real-time 2D/3D physics simulation visualization
- Interactive controls for Klein-Gordon and Reaction-Diffusion dynamics
- Click-to-perturb on 2D canvas
- Orbit controls on 3D view
- First tab is non-closable (always present)

### 2. **Real-time Plot** (`plot`)
- Live plotting of invariants (Energy, Entropy, Lyapunov, Mass)
- Recording controls (pause/resume)
- Export to CSV functionality
- Configurable sample history (default: 200 points)
- Recharts-based visualization

### 3. **Report Builder** (`report`)
- Visual document editor for research reports
- Drag-and-drop interface
- **Supported Elements:**
  - Headings (editable text)
  - Text blocks (editable content)
  - Images (with captions)
  - Tables (parameter displays)
  - Plot placeholders
  - Equations (LaTeX-style)
- Preview mode
- Export functionality
- 8.5" paper canvas

### 4. **Code Editor** (`editor`)
- Full-featured text/code editor
- Line numbers with synchronized scrolling
- Tab support for indentation
- Syntax awareness (icons based on file extension)
- **Features:**
  - Real-time character/line counting
  - Cursor position display (line & column)
  - Save functionality with console logging
  - Copy to clipboard
  - Download file
  - Reset to original content
  - Modified indicator (● symbol)
  - Read-only mode support
- File-specific language detection
- Opened from File Explorer

### 5. **Experiment Designer** (`experiment`) ⭐ NEW
- Visual node-based experiment builder
- Inspired by Unreal Engine Blueprints and OpenAI Agent Builder
- **Node Categories:**
  - **Instruments**: Mass Meter, Energy Meter, Lyapunov Meter
  - **Gates**: Threshold Gate, Conservation Gate (pass/fail validation)
  - **Storage**: Time Series Storage, CSV Export
  - **Math**: Add, Multiply, and other operations
  - **Kernels**: Direct kernel field outputs
  - **Custom**: User-created node types
- **Features:**
  - Drag-and-drop node placement
  - Visual connection wiring between ports
  - Color-coded port types (number, vector, field, boolean, data, trigger)
  - Pan & zoom canvas with grid background
  - Node properties panel
  - Save/Load experiment graphs
  - Run experiment execution
  - Custom node builder (create your own instruments)
- **Workflow:**
  1. Select nodes from left toolbox
  2. Click to add to canvas
  3. Drag nodes to position
  4. Click output port, then input port to connect
  5. Configure node properties in right panel
  6. Save or run experiment

## Tab Management

### Creating New Tabs

**Method 1: Tab Bar Plus Button**
- Click the `+` button in the center tab bar
- Creates a new Report Builder tab by default

**Method 2: Command Palette (⌘P / Ctrl+P)**
- Press `Ctrl+P` (Windows/Linux) or `⌘P` (Mac)
- Type command to create:
  - "New Simulation Canvas"
  - "New Real-time Plot"
  - "New Report Builder"
- Also use for quick navigation between existing tabs

**Method 3: Programmatic**
```typescript
const newTab: Tab = {
  id: 'unique-id',
  title: 'Tab Title',
  type: 'canvas' | 'plot' | 'report',
  icon: <ReactNode>,
  closable: true,
  modified: false, // Optional: shows dot indicator
};
```

### Closing Tabs
- Click the `×` button on individual tabs
- Some tabs marked as `closable: false` cannot be closed
- Closing active tab automatically switches to nearest tab

### Reordering Tabs
- **Drag and Drop:** Click and drag tabs to reorder
- Visual indicator shows drop target
- Maintains active tab selection

### Tab Context Menu (Future Enhancement)
- Right-click on tab for options:
  - Close
  - Duplicate
  - Split View
  - Pin/Unpin

## Docking Areas

### Current Implementation

1. **Left Sidebar** (Activity Bar Controlled)
   - **File Explorer** ⭐ NEW
     - Hierarchical file tree
     - Search files
     - Create new files/folders
     - Click to open in editor
   - **Kernel Explorer**
     - Manage physics kernels
     - Activate/deactivate kernels
   - **Research API**
     - Search arXiv, PubMed, CrossRef
   - **AI Assistant** (Coming Soon)
   - **Diagnostics** (Quick view)
   - **Properties** (Quick view)
   - **Layout Manager** (Coming Soon)
   - Toggleable via toolbar
   - Resizable (15-30% width)

2. **Bottom Panel**
   - Console (system messages)
   - Diagnostics (live invariants)
   - Data (tabular data views)
   - Tab-based interface
   - Toggleable via toolbar
   - Resizable (15-50% height)

3. **Right Sidebar**
   - Properties Panel
   - Kernel parameters
   - Global settings
   - Invariants display
   - Tab-based internal navigation
   - Toggleable via toolbar
   - Resizable (20-35% width)

4. **Center Canvas**
   - Multi-tab editor area
   - Simulation canvas, plots, reports, code editors ⭐ NEW
   - Always visible
   - Tab bar with add/close controls

### Future Docking Enhancements

**Planned Features:**
- Drag tabs between docking areas
- Create tab groups in any panel
- Floating windows
- Split view (horizontal/vertical)
- Save/restore layouts
- Custom panel arrangements

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/⌘ + P` | Open Command Palette |
| `Ctrl/⌘ + W` | Close Active Tab (future) |
| `Ctrl/⌘ + Tab` | Next Tab (future) |
| `Ctrl/⌘ + Shift + Tab` | Previous Tab (future) |
| `Ctrl/⌘ + 1-9` | Jump to Tab N (future) |

## Report Builder Details

### Element Types

**Heading**
- Large, bold text
- Editable inline (click to edit)
- Default: "New Heading"

**Text Block**
- Paragraph text
- Editable inline
- Default: "Double-click to edit..."

**Image**
- Display images from URL
- Caption support
- Default: Placeholder from Unsplash

**Table**
- Parameter display tables
- Header row + data rows
- Example: Kernel parameters with values and units

**Plot Placeholder**
- Visual marker for plot insertion
- Caption support
- Can be populated with simulation data

**Equation**
- Monospace font
- Syntax highlighting
- Example: "∂φ/∂t = Dφ∇²φ - φm² + α(1-φ)"

### Working with Elements

1. **Add Element:** Click toolbox icons on left
2. **Select Element:** Click on element
3. **Move Element:** Drag selected element
4. **Edit Content:** Double-click text elements
5. **Delete Element:** Click trash icon when selected
6. **Preview:** Toggle preview mode to see final output
7. **Export:** Export report data structure

### Layout Tips

- Elements are positioned absolutely on 8.5" paper
- Use preview mode to see final appearance
- Elements can overlap (use with caution)
- Background is white for print-ready output
- Editor background is dark for comfort

## Data Panel (Bottom Panel Tab)

### Overview
The Data tab in the bottom panel provides tabular views of simulation data and kernel configurations. It features two viewing modes that can be toggled:

### View Modes

**1. Time Series Data**
- Captures simulation invariants over time
- Automatically records data every 1 second when simulation is running
- Displays: Time, Energy, Entropy, Lyapunov, Mass, Energy Drift
- Keeps last 100 rows (auto-cleanup to prevent memory issues)
- Manual capture available via Refresh button

**2. Kernel Parameters**
- Shows all kernel configurations in table format
- Displays: Kernel name, type, active status, equation reference
- All kernel-specific parameters (Dφ, Dm, α, β, etc.)
- Updates immediately when parameters change
- Useful for comparing kernel configurations

### Features

**Sorting**
- Click column headers to sort
- Toggle between ascending/descending
- Visual indicator shows active sort column

**Search/Filter**
- Real-time search across all columns
- Case-insensitive matching
- Shows filtered row count

**Export**
- CSV export with single click
- Properly escaped values
- Timestamped filename
- Includes all visible data (respects filters)

**Data Capture**
- Automatic: Records every 1 second when simulating
- Manual: Click Refresh to capture current state
- Smart memory management (100 row limit)

### Use Cases

1. **Data Analysis**
   - Export CSV for analysis in Excel/Python/R
   - Track parameter evolution over time
   - Compare different simulation runs

2. **Debugging**
   - Verify kernel parameters are correct
   - Check which kernels are active
   - Monitor invariant stability

3. **Documentation**
   - Copy data into reports
   - Generate parameter tables
   - Record experimental conditions

4. **Quality Assurance**
   - Verify mass conservation
   - Check energy drift bounds
   - Monitor Lyapunov exponent

## Integration with Physics Engine

### Data Flow

**Canvas → Plot:**
- Invariants automatically feed to plot views
- Real-time updates when simulation is running
- Synchronized across all plot tabs

**Canvas → Data:**
- Automatic data capture when running
- Invariants recorded to time series
- Manual snapshot via Refresh button

**Canvas → Report:**
- Simulation results can be embedded
- Plot placeholders for static charts
- Parameter tables auto-populate from kernels
- Data tables can be exported and embedded

**Kernel Changes:**
- Reflected in all active views
- Console logs parameter updates
- Diagnostics panel updates in real-time
- Data panel shows updated parameters instantly

## Best Practices

1. **Use Multiple Views:**
   - Keep simulation canvas in one tab
   - Monitor invariants in plot tab
   - Build documentation in report tab

2. **Tab Organization:**
   - Close unused tabs to reduce clutter
   - Keep frequently used tabs leftmost
   - Use descriptive tab names

3. **Performance:**
   - Multiple plot tabs may impact FPS
   - Pause recording in unused plot tabs
   - Close heavy report builder tabs when not in use

4. **Workflow:**
   - Set up simulation in canvas tab
   - Start recording in plot tab
   - Document findings in report tab
   - Export data and reports at end

## Extensibility

### Adding New Tab Types

To add a custom tab type:

1. **Define Tab Type:**
```typescript
export type CustomTabType = 'canvas' | 'plot' | 'report' | 'myCustomType';
```

2. **Create Component:**
```typescript
export function MyCustomView(props: MyCustomViewProps) {
  return <div>Custom content</div>;
}
```

3. **Update Render Function:**
```typescript
case 'myCustomType':
  return <MyCustomView {...props} />;
```

4. **Add to Command Palette:**
```typescript
<CommandItem onSelect={() => onCreateTab('myCustomType')}>
  <MyIcon />
  <span>New Custom View</span>
</CommandItem>
```

### Custom Panel Locations

Future versions will support:
- Custom dock points
- Persistent layout state
- Tab drag-drop between panels
- Multi-window support

## Technical Notes

- Tab state managed in React `useState`
- Unique IDs generated with `Date.now()`
- Icon components from `lucide-react`
- Resizable panels from custom `resizable` component
- Command palette uses `cmdk` library
- Drag-drop uses native HTML5 DnD API

## Known Limitations

1. Cannot yet drag tabs between dock areas
2. No persistent tab state (resets on refresh)
3. No undo/redo in report builder
4. Report export is JSON only (no PDF/HTML yet)
5. Single editor group (no split view yet)

## Future Roadmap

- [ ] Tab persistence (localStorage)
- [ ] Split view (horizontal/vertical)
- [ ] Drag tabs between docks
- [ ] Floating windows
- [ ] Layout presets
- [ ] Undo/redo in report builder
- [ ] Rich text editor for reports
- [ ] Plot embedding in reports
- [ ] PDF export from reports
- [ ] Custom color themes per tab
- [ ] Tab groups/stacks
- [ ] Minimap navigation
