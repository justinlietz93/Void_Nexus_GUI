# Experiment Designer - Visual Node-Based Workflow

## Overview

The Experiment Designer is a visual programming interface for designing, configuring, and executing physics experiments in Void Nexus. Inspired by Unreal Engine's Blueprints and OpenAI's Agent Builder, it provides a node-based workflow for connecting instruments, gates, storage, and computational elements.

## Concept

Instead of writing code or configuring experiments through forms, users visually compose experiment workflows by:

1. **Dragging nodes** from a toolbox onto a canvas
2. **Connecting ports** between nodes to route data
3. **Configuring properties** for each node
4. **Running the graph** to execute the experiment
5. **Saving/loading** experiment configurations

This approach makes complex experimental setups more intuitive and easier to understand at a glance.

## Interface Layout

### Left Panel: Node Library
- **Categories** (expandable/collapsible):
  - **Instruments** 🔬: Measurement tools
  - **Gates** ✓: Validation and control flow
  - **Storage** 💾: Data persistence
  - **Math** ➕: Mathematical operations
  - **Kernels** 🌊: Physics kernel outputs
  - **Custom** 🔧: User-created nodes
- **Create Custom Node** button for building new node types
- Each node shows: Icon, Name, Category color

### Center Panel: Canvas
- **Grid background** (dark, Blueprint-style)
- **Infinite canvas** with pan and zoom
- **Nodes** positioned freely
- **Connections** drawn as bezier curves
- **Color-coded** by port type

### Top Toolbar
- **Run/Stop** experiment execution
- **Save/Load** experiment graphs
- **Zoom controls** (-/+/Reset)
- **Delete** selected node
- **Status** indicator (Running/Idle)

### Right Panel: Properties
- **Node details** when selected
- **Configurable parameters** for each node
- **Position** display
- **Description** text
- Real-time property editing

### Bottom Status Bar
- **Node count** and **connection count**
- **Execution status**

## Node Types

### 1. Instrument Nodes (Blue - #60A5FA)

Measure physical properties of fields and simulations.

#### Mass Meter ⚖️
- **Purpose**: Measures total mass of a field
- **Inputs**: 
  - Field (field type)
- **Outputs**:
  - Mass (number type)
- **Properties**:
  - `precision`: Measurement precision (default: 1e-8)

#### Energy Meter ⚡
- **Purpose**: Measures total energy
- **Inputs**:
  - Field (field type)
- **Outputs**:
  - Energy (number type)
- **Properties**:
  - `precision`: Measurement precision (default: 1e-8)

#### Lyapunov Meter 📊
- **Purpose**: Calculates Lyapunov exponent for stability analysis
- **Inputs**:
  - Field (field type)
- **Outputs**:
  - Exponent (number type)
- **Properties**:
  - `window`: Sample window size (default: 100)

### 2. Gate Nodes (Green - #10B981)

Validation and pass/fail checks for experiment criteria.

#### Threshold Gate 🚦
- **Purpose**: Pass if value exceeds or falls below threshold
- **Inputs**:
  - Value (number)
  - Threshold (number)
- **Outputs**:
  - Pass (boolean)
  - Trigger (trigger type - fires when condition met)
- **Properties**:
  - `threshold`: Threshold value (default: 1.0)
  - `mode`: 'greater' or 'less' (default: 'greater')

#### Conservation Gate ✓
- **Purpose**: Verify conservation laws are maintained
- **Inputs**:
  - Initial (number)
  - Current (number)
- **Outputs**:
  - Pass (boolean)
  - Error (number - absolute difference)
- **Properties**:
  - `tolerance`: Acceptable error (default: 1e-6)

### 3. Storage Nodes (Pink - #EC4899)

Data collection and export functionality.

#### Time Series Storage 💾
- **Purpose**: Store values over time for analysis
- **Inputs**:
  - Value (number)
  - Timestamp (number)
- **Outputs**:
  - Data (data type - array of samples)
- **Properties**:
  - `maxSamples`: Maximum samples to store (default: 1000)

#### CSV Export 📄
- **Purpose**: Export collected data to CSV file
- **Inputs**:
  - Data (data type)
- **Outputs**: None (terminal node)
- **Properties**:
  - `filename`: Output filename (default: 'export.csv')
  - `autoSave`: Auto-save on update (default: false)

### 4. Math Nodes (Indigo - #6366F1)

Mathematical operations for data processing.

#### Add ➕
- **Purpose**: Add two numbers
- **Inputs**: A (number), B (number)
- **Outputs**: Result (number)

#### Multiply ✖️
- **Purpose**: Multiply two numbers
- **Inputs**: A (number), B (number)
- **Outputs**: Result (number)

### 5. Kernel Nodes (Teal - #14B8A6)

Direct outputs from physics kernels.

#### Reaction-Diffusion Kernel 🌊
- **Purpose**: Output field from RD kernel
- **Inputs**: None (reads from kernel)
- **Outputs**: Field (field type)
- **Properties**:
  - `kernelId`: Which kernel to read from (default: 'rd_main')

## Port Types and Colors

Visual coding uses **typed ports** that can only connect to compatible types:

| Port Type | Color | Description | Example |
|-----------|-------|-------------|---------|
| `number` | Blue (#60A5FA) | Scalar values | Energy: 2.45 |
| `vector` | Orange (#F59E0B) | 3D vectors | Position: [1, 2, 3] |
| `field` | Teal (#14B8A6) | Full field data | φ(x,y) grid |
| `boolean` | Green (#10B981) | True/false | Pass: true |
| `data` | Pink (#EC4899) | Arrays/datasets | Time series |
| `trigger` | Purple (#8B5CF6) | Event signal | On threshold |

**Connection Rules**:
- Can only connect output → input
- Must match types (blue → blue, etc.)
- One output can connect to multiple inputs
- One input can only have one connection

## Workflow Examples

### Example 1: Mass Conservation Test

**Goal**: Verify mass is conserved during simulation

**Setup**:
1. Add **RD Kernel** node → outputs Field
2. Add **Mass Meter** → connect Field from kernel
3. Add **Conservation Gate** → connect:
   - Initial: Mass (from meter, at t=0)
   - Current: Mass (from meter, live)
4. Add **Time Series Storage** → connect Error from gate
5. Add **CSV Export** → connect Data from storage

**Execution**:
- Run simulation
- Mass is measured each frame
- Gate compares to initial value
- Error is logged over time
- Export to CSV for analysis

### Example 2: Energy Threshold Trigger

**Goal**: Trigger event when energy exceeds threshold

**Setup**:
1. Add **RD Kernel** → outputs Field
2. Add **Energy Meter** → connect Field
3. Add **Threshold Gate** → connect:
   - Value: Energy from meter
   - Threshold: 5.0 (manual input)
4. Configure gate: `mode: 'greater'`, `threshold: 5.0`
5. Connect Trigger output to subsequent action

**Result**: Trigger fires when E > 5.0

### Example 3: Multi-Invariant Monitoring

**Goal**: Track multiple invariants simultaneously

**Setup**:
1. **RD Kernel** → Field output (branched to 3 meters)
2. **Mass Meter** → Mass output
3. **Energy Meter** → Energy output
4. **Lyapunov Meter** → Exponent output
5. Three **Time Series Storage** nodes (one per invariant)
6. Three **CSV Export** nodes (separate files)

**Result**: Complete invariant history for analysis

## Creating Custom Nodes

### Node Builder Interface

Click **"Create Custom Node"** in toolbox to open builder:

1. **Basic Info**:
   - Name: "My Custom Meter"
   - Category: Select from dropdown
   - Description: "Measures custom property"
   - Color: Pick from palette
   - Icon: Select emoji or character

2. **Define Inputs**:
   - Click "Add Input"
   - Set: Name, Type (from dropdown)
   - Repeat for each input

3. **Define Outputs**:
   - Click "Add Output"
   - Set: Name, Type
   - Repeat for each output

4. **Default Properties**:
   - Add key-value pairs
   - Example: `sensitivity: 0.5`

5. **Save to Library**:
   - Adds to "Custom" category
   - Available for all experiments

### Custom Node Example: Stability Analyzer

```
Name: Stability Analyzer
Category: Instrument
Icon: 📈
Color: #F59E0B (Orange)

Inputs:
  - Field (field)
  - TimeWindow (number)

Outputs:
  - IsStable (boolean)
  - StabilityScore (number)

Properties:
  - threshold: 0.95
  - method: 'lyapunov'
```

## Graph Execution

### Execution Flow

When you click **Run**:

1. **Validation**: Check for cycles, disconnected nodes
2. **Topological Sort**: Determine execution order
3. **Frame Loop**: For each simulation frame:
   - Read kernel outputs
   - Propagate data through connections
   - Execute nodes in order
   - Update storage nodes
   - Check gate conditions
4. **Triggers**: Fire events when conditions met
5. **Export**: Write to files if configured

### Execution Modes

**Live Mode** (Default):
- Updates every simulation frame
- Real-time feedback
- Performance intensive

**Batch Mode**:
- Run for N frames, then stop
- Export results
- Better for long runs

**Step Mode**:
- Manual frame advance
- Debug experiments
- Inspect intermediate values

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Pan canvas | Middle mouse drag |
| Zoom in/out | Mouse wheel |
| Select node | Left click |
| Delete selected | Delete / Backspace |
| Deselect | Click canvas |
| Start connecting | Click output port |
| Cancel connection | Right click / Esc |
| Run experiment | Ctrl+R / ⌘R |
| Save graph | Ctrl+S / ⌘S |

## Canvas Controls

**Pan**:
- Click and drag empty canvas
- Arrow keys (when focused)

**Zoom**:
- Mouse wheel
- Zoom buttons in toolbar
- Pinch gesture (touchpad)

**Select**:
- Click node to select
- Click canvas to deselect
- Delete key to remove

**Connect**:
1. Click output port (right side)
2. Click input port on another node (left side)
3. Connection drawn automatically

**Disconnect**:
- Right-click connection
- Or delete node (removes all connections)

## Saving and Loading

### Save Format (JSON)

```json
{
  "id": "experiment-001",
  "name": "Mass Conservation Test",
  "nodes": [
    {
      "id": "node-123",
      "type": "mass_meter",
      "position": { "x": 100, "y": 200 },
      "data": { "precision": 1e-8 }
    }
  ],
  "connections": [
    {
      "id": "conn-456",
      "sourceNodeId": "node-123",
      "sourcePortId": "output-0",
      "targetNodeId": "node-789",
      "targetPortId": "input-0",
      "type": "number"
    }
  ],
  "viewport": {
    "zoom": 1,
    "pan": { "x": 0, "y": 0 }
  },
  "metadata": {
    "created": "2024-11-09T10:00:00Z",
    "modified": "2024-11-09T11:30:00Z"
  }
}
```

### Loading Experiments

- Click **Load** button
- Select JSON file
- Graph reconstructed on canvas
- All connections restored
- Viewport position preserved

## Best Practices

### Organization

1. **Left to Right Flow**: Source nodes (kernels) on left, outputs on right
2. **Group Related Nodes**: Keep functionally related nodes close
3. **Avoid Crossing Wires**: Route connections to minimize crossings
4. **Use Color**: Leverage port colors to visualize data types
5. **Comment Nodes**: Add text nodes for documentation (future feature)

### Performance

1. **Minimize Complexity**: Fewer nodes = faster execution
2. **Batch Operations**: Use fewer, more complex nodes vs. many simple ones
3. **Limit Storage**: Set reasonable `maxSamples` on storage nodes
4. **Disable Unused**: Remove disconnected nodes
5. **Profile Execution**: Monitor frame time in status bar

### Debugging

1. **Inspect Properties**: Select nodes to see live values (future)
2. **Add Checkpoints**: Insert storage nodes to capture intermediate data
3. **Use Gates**: Add validation gates to verify assumptions
4. **Step Through**: Use step mode to advance frame-by-frame
5. **Export Data**: Save intermediate results for external analysis

## Advanced Features (Future)

### Subgraphs
- Encapsulate node groups into reusable modules
- Create "Instrument Packages"
- Share between experiments

### Conditionals
- If/Else nodes
- Switch nodes
- Loop nodes

### Variables
- Named variables
- Global experiment state
- Persistent across frames

### Debugging
- Breakpoints on nodes
- Watch values
- Step into/over execution

### Collaboration
- Share experiment graphs
- Version control integration
- Collaborative editing

### Templates
- Pre-built experiment templates
- One-click setups for common tasks
- Community library

## Integration with Void Nexus

### Kernel Access

Experiment Designer has **read-only** access to active kernels:
- RD kernels (field data)
- Klein-Gordon kernels
- Metriplectic core
- All 11 kernel families

### Data Export

Exported data integrates with:
- **Data Panel**: View tables
- **Plot View**: Visualize trends
- **Report Builder**: Insert into reports
- **External Tools**: MATLAB, Python, etc.

### Console Logging

Experiment events logged to Console:
- Execution start/stop
- Gate failures
- File exports
- Errors and warnings

## Troubleshooting

### Issue: Can't Connect Ports

**Cause**: Type mismatch or wrong direction
**Solution**: 
- Check port colors match
- Ensure output → input (not input → input)
- Look for type in tooltip

### Issue: Node Not Executing

**Cause**: Disconnected or missing input
**Solution**:
- Check all required inputs connected
- Verify source node is executing
- Look for error in console

### Issue: Slow Performance

**Cause**: Too many nodes or complex graph
**Solution**:
- Simplify graph
- Reduce storage sample count
- Disable unused connections
- Run in batch mode

### Issue: Data Not Saving

**Cause**: File permissions or invalid path
**Solution**:
- Check console for errors
- Verify filename is valid
- Ensure write permissions
- Try different location

## Examples Library

### Distributed with Void Nexus:

1. **Basic_MassConservation.json**: Mass tracking example
2. **EnergyThreshold.json**: Threshold gate demo
3. **MultiInvariant.json**: Track all invariants
4. **StabilityAnalysis.json**: Lyapunov monitoring
5. **GateChain.json**: Multiple validation gates
6. **CustomInstrument.json**: Shows custom node usage

Load these from the **Examples** folder to learn!

## API Reference

### ExperimentGraph Interface

```typescript
interface ExperimentGraph {
  id: string;
  name: string;
  nodes: ExperimentNode[];
  connections: NodeConnection[];
  viewport: {
    zoom: number;
    pan: { x: number; y: number };
  };
  metadata: {
    created: string;
    modified: string;
    description?: string;
  };
}
```

### Node Definition

```typescript
interface ExperimentNode {
  id: string;
  type: string;
  category: NodeCategory;
  label: string;
  position: { x: number; y: number };
  inputs: NodePort[];
  outputs: NodePort[];
  data: Record<string, any>;
  color?: string;
  description?: string;
}
```

### Creating Nodes Programmatically

```typescript
const customMeter: CustomNodeDefinition = {
  id: 'my-meter',
  type: 'my_meter',
  name: 'My Custom Meter',
  category: 'instrument',
  description: 'Measures my custom property',
  color: '#60A5FA',
  icon: '📏',
  inputs: [
    { name: 'Field', type: 'field', isInput: true, isConnected: false }
  ],
  outputs: [
    { name: 'Value', type: 'number', isInput: false, isConnected: false }
  ],
  defaultData: { sensitivity: 1.0 }
};
```

## Resources

- **Tutorial Videos**: Coming soon
- **Example Graphs**: See `/examples` folder
- **Community Forums**: Share your experiments
- **API Docs**: Full TypeScript reference
- **Template Library**: Pre-built experiment setups

## Feedback

We're actively developing the Experiment Designer! Share your feedback:
- Feature requests
- Bug reports
- Custom node ideas
- Workflow improvements

The visual programming paradigm makes complex physics experiments accessible to researchers without extensive coding experience, while still providing the power and flexibility needed for advanced scientific work.
