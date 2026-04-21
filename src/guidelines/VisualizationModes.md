# Visualization Modes & Canvas Controls

## Overview

The Simulation Canvas in Void Nexus provides a comprehensive visualization system inspired by professional 3D tools like Blender. Overlay controls are positioned at canvas corners/borders for minimal clutter while providing access to all visualization modes needed for studying unified physics theories.

## Interface Layout

### Overlay Control Positions

**TOP-LEFT**: 🎨 Visualization Mode Selector  
**TOP-RIGHT**: 📷 Camera & View Controls  
**BOTTOM-LEFT**: 🖌️ Display & Rendering Options  
**BOTTOM-RIGHT**: ℹ️ Quick Info Display  
**CENTER-RIGHT**: 🧭 Orientation Gizmo (3D only)

All overlays feature:
- Semi-transparent dark background with backdrop blur
- Subtle borders (#3e3e42)
- Shadow effects for depth
- Hover states for interactivity
- Consistent design language

## Visualization Modes

Access via **TOP-LEFT** overlay. Click to open dropdown menu with 11 physics domains.

### 1. Field Dynamics (Default) 🌊
**Color**: Teal (#14B8A6)  
**Use Case**: Standard reaction-diffusion and field visualization  
**Features**:
- Real-time field evolution
- Pattern formation
- Metriplectic dynamics
- Default visualization mode

**Best For**: 
- Reaction-diffusion systems
- Klein-Gordon fields
- General field dynamics

---

### 2. Wave Frequencies 📻
**Color**: Blue (#60A5FA)  
**Use Case**: Electromagnetic wave spectrum analysis  
**Features**:
- Frequency domain visualization
- Wave propagation
- Interference patterns
- Standing waves

**Best For**:
- EM wave propagation
- Resonance phenomena
- Fourier analysis
- Wave-particle duality studies

**Adjustable Parameters**:
- Frequency range
- Wavelength visualization
- Amplitude mapping
- Phase visualization

---

### 3. Light/Photon ✨
**Color**: Yellow (#FBBF24)  
**Use Case**: Optical frequencies and photon path tracing  
**Features**:
- Photon trajectories
- Light ray paths
- Optical frequency spectrum
- Refraction/reflection visualization

**Best For**:
- Optics experiments
- Photon behavior studies
- QED phenomena
- Light-matter interaction

**Special Options**:
- Photon density
- Ray tracing quality
- Wavelength-to-color mapping
- Polarization vectors

---

### 4. Gravity Field ⚖️
**Color**: Purple (#8B5CF6)  
**Use Case**: Gravitational field lines and spacetime curvature  
**Features**:
- Field line visualization
- Geodesic paths
- Curvature heatmaps
- Potential wells

**Best For**:
- General relativity studies
- Gravitational wave propagation
- Curved spacetime dynamics
- Mass-energy coupling

**Visualization Options**:
- Field line density
- Curvature exaggeration
- Embedding diagrams
- Metric tensor components

---

### 5. Magnetic Field 🧲
**Color**: Pink (#EC4899)  
**Use Case**: Magnetic flux lines and field dynamics  
**Features**:
- Magnetic field lines
- Flux density visualization
- B-field vectors
- Magnetic moment tracking

**Best For**:
- Electromagnetism
- Plasma dynamics
- Magnetic confinement
- Maxwell equations

**Parameters**:
- Field line count
- Vector field density
- Flux tube rendering
- Solenoid/dipole modes

---

### 6. Cosmology 🌍
**Color**: Orange (#F59E0B)  
**Use Case**: Large-scale structure and cosmic expansion  
**Features**:
- Hubble flow visualization
- Large-scale structure
- Cosmic web rendering
- Expansion dynamics

**Best For**:
- Cosmological simulations
- Structure formation
- Dark matter/energy studies
- Universe evolution

**Cosmic Features**:
- Comoving coordinates
- Redshift mapping
- Expansion rate visualization
- CMB fluctuations

---

### 7. Biological Systems 🧬
**Color**: Green (#10B981)  
**Use Case**: Biomolecular and cellular dynamics  
**Features**:
- Protein folding
- Membrane dynamics
- Chemical concentration gradients
- Molecular structures

**Best For**:
- Biophysics
- Reaction-diffusion in biology
- Pattern formation (morphogenesis)
- Molecular dynamics

**Biological Options**:
- Molecular representation (ball-and-stick, ribbon)
- Concentration heatmaps
- Cellular automata
- Diffusion tracking

---

### 8. Fluid/Smoke 💨
**Color**: Indigo (#6366F1)  
**Use Case**: Fluid dynamics and turbulence visualization  
**Features**:
- Velocity field streamlines
- Vorticity visualization
- Turbulence rendering
- Smoke density

**Best For**:
- Navier-Stokes equations
- Turbulent flow
- Aerodynamics
- Weather patterns

**Fluid Parameters**:
- Viscosity effects
- Reynolds number
- Streamline density
- Vortex identification

---

### 9. Stress/Tension 🔥
**Color**: Red (#EF4444)  
**Use Case**: Material stress analysis via heatmaps  
**Features**:
- Stress tensor visualization
- Strain heatmaps
- Deformation display
- Fracture propagation

**Best For**:
- Material science
- Elasticity theory
- Structural mechanics
- Fracture dynamics

**Stress Visualization**:
- Von Mises stress
- Principal stresses
- Strain energy density
- Deformation magnitude

---

### 10. Quantum Phenomena ⚛️
**Color**: Purple (#A855F7)  
**Use Case**: Quantum state and wavefunction visualization  
**Features**:
- Wavefunction probability density
- Quantum interference
- Entanglement visualization
- State superposition

**Best For**:
- Quantum mechanics
- Schrödinger equation
- Quantum field theory
- Wave packets

**Quantum Options**:
- Probability isosurfaces
- Phase visualization
- Coherence patterns
- Measurement collapse effects

---

### 11. Quantum Chip 💻
**Color**: Cyan (#06B6D4)  
**Use Case**: Qubit arrays and quantum computing visualization  
**Features**:
- Qubit state vectors
- Entanglement networks
- Gate operations
- Quantum circuit flow

**Best For**:
- Quantum computing
- Qubit manipulation
- Quantum algorithms
- Error correction studies

**Qubit Visualization**:
- Bloch sphere representation
- Entanglement graphs
- Circuit diagram overlay
- Fidelity heatmaps

---

## Camera & View Controls

Access via **TOP-RIGHT** overlay and quick buttons.

### Camera Modes

**Perspective** 👁️ (Default)
- Natural 3D depth perception
- Realistic rendering
- Best for immersive exploration

**Orthographic** 📦
- Parallel projection (no perspective distortion)
- Accurate measurements
- Technical/engineering view
- Best for precision work

**Free Fly** 🛸
- Unrestricted camera movement
- WASD + mouse controls
- Best for complex 3D navigation

### View Options

**Show Axes** ✚
- Display X (red), Y (green), Z (blue) axes
- Origin marker
- Scale reference

**Bounding Box** □
- Simulation domain boundaries
- Dimension display
- Spatial reference

**Vector Field** →
- Overlay directional vectors
- Adjustable density
- Arrow/line rendering

### Quick Controls

**Reset View** 🎯
- Return to default camera position
- Reset zoom and rotation
- Quick orientation recovery

**Toggle Axes** ✚
- Quick show/hide coordinate axes
- Single-click access

---

## Display & Rendering Options

Access via **BOTTOM-LEFT** overlay.

### Shading Modes

**Wireframe**
- Edge-only rendering
- See internal structure
- Minimal visual clutter
- Best for topology analysis

**Solid**
- Flat shading
- Fast rendering
- Good for performance
- Clear geometric structure

**Material** (Default)
- Smooth shading
- Surface normals
- Realistic appearance
- Best for presentations

**Heatmap**
- Value-based coloring
- Color scale legend
- Quantitative analysis
- Best for scientific data

### Rendering Parameters

**Field Opacity** (0-100%)
- Control transparency
- See interior structures
- Layer multiple fields
- Default: 80%

**Grid Density** (5-50)
- Mesh resolution
- Performance vs. quality tradeoff
- Default: 20

**Particle Density** (100-5000)
- Particle system count
- Used in particle-based visualizations
- Default: 1000

### Advanced Rendering

**Streamlines** 🌀
- Flow path visualization
- Velocity field integration
- Particle tracing
- Lagrangian view

**Isosurfaces** 📊
- Constant-value surfaces
- 3D contour visualization
- Threshold surfaces
- Multiple levels

**Particles** •••
- Particle-based rendering
- Lagrangian dynamics
- Smoke/fluid effects
- Tracer particles

---

## Quick Info Display

**BOTTOM-RIGHT** overlay shows:

**Current Mode**
- Active visualization mode
- Color-coded indicator
- Always visible

**Shading Type**
- Current shading mode
- Quick reference

---

## Orientation Gizmo

**CENTER-RIGHT** (3D mode only)

Small viewport showing:
- Current view orientation
- X/Y/Z axis directions
- Rotation reference
- Click axes to snap to orthogonal views

**Colors**:
- **X**: Red
- **Y**: Green  
- **Z**: Blue

---

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Toggle Grid | G |
| Toggle Axes | A |
| Reset View | R |
| Cycle Shading | S |
| Next Viz Mode | V |
| Camera Perspective | 1 |
| Camera Orthographic | 2 |
| Camera Free Fly | 3 |
| Toggle Fullscreen | F |
| Screenshot | Ctrl+Shift+S |

---

## Mouse Controls

### 3D View

**Orbit** (Default)
- Left-click drag: Rotate around target
- Middle-click drag: Pan view
- Scroll: Zoom in/out
- Right-click: Context menu (future)

**Free Fly Mode**
- WASD: Move camera
- Mouse: Look around
- Shift: Speed boost
- Space: Ascend
- Ctrl: Descend

### 2D View

- Click: Perturb field (add energy)
- Drag: Paint perturbation
- Scroll: Zoom
- Middle-click drag: Pan

---

## Use Case Examples

### Example 1: Studying Electromagnetic Waves

**Setup**:
1. Select **Wave Frequencies** mode (📻)
2. Set camera to **Perspective**
3. Enable **Vector Field** overlay
4. Set shading to **Heatmap**
5. Adjust **Field Opacity** to 60% to see interior

**Result**: Clear view of wave propagation with directional indicators and frequency-based coloring.

---

### Example 2: Analyzing Quantum Qubit States

**Setup**:
1. Select **Quantum Chip** mode (💻)
2. Camera: **Orthographic** for clear grid view
3. Enable **Axes** and **Bounding Box**
4. Shading: **Material** with high opacity
5. Enable **Particles** for qubit state clouds

**Result**: Professional view of qubit array with clear entanglement visualization.

---

### Example 3: Fluid Turbulence Study

**Setup**:
1. Select **Fluid/Smoke** mode (💨)
2. Enable **Streamlines**
3. Set **Particle Density** to 3000+
4. Camera: **Free Fly** for dynamic exploration
5. Shading: **Wireframe** + **Material** hybrid (via opacity)

**Result**: Rich visualization of turbulent flow with pathlines.

---

### Example 4: Gravitational Field Lines

**Setup**:
1. Select **Gravity Field** mode (⚖️)
2. Camera: **Perspective**
3. Enable **Isosurfaces** for potential levels
4. Shading: **Heatmap** for curvature intensity
5. Grid Density: 30 (higher resolution)

**Result**: Detailed view of spacetime curvature and field lines.

---

## Performance Optimization

### High Performance Settings
- Shading: **Solid** or **Wireframe**
- Grid Density: 10-15
- Particle Density: 500-1000
- Disable: Streamlines, Isosurfaces
- Camera: **Orthographic** (faster than Perspective)

### High Quality Settings
- Shading: **Material**
- Grid Density: 30-50
- Particle Density: 3000-5000
- Enable: All advanced features
- Camera: **Perspective** with high FOV

### Balanced Settings (Default)
- Shading: **Material**
- Grid Density: 20
- Particle Density: 1000
- Selective feature enable
- Camera: **Perspective**

---

## Color Scales

Available color maps for heatmap shading:

**Scientific**:
- Viridis (default)
- Plasma
- Inferno
- Cividis (colorblind-friendly)

**Diverging**:
- RdBu (Red-Blue)
- Coolwarm
- Seismic

**Sequential**:
- Hot
- Cool
- Rainbow (caution: not perceptually uniform)

---

## Accessibility Features

**Colorblind Modes**:
- Cividis color scale
- High contrast options
- Pattern overlays

**Screen Reader**:
- Labeled controls
- Keyboard navigation
- Status announcements

**Reduced Motion**:
- Disable animations
- Static camera modes
- Simplified transitions

---

## Advanced Features (Future)

### Measurement Tools
- Distance measurement
- Angle measurement
- Volume calculation
- Field value sampling

### Annotations
- Label points of interest
- Arrows and markers
- Text overlays
- Dimension lines

### Custom Shaders
- User-defined coloring
- Custom rendering pipelines
- GLSL shader editor
- Material properties

### VR Support
- VR headset compatibility
- 3D stereoscopic rendering
- Hand controller support
- Room-scale navigation

---

## Technical Details

### Rendering Pipeline

1. **Geometry Generation**: Mesh or particle positions computed
2. **Shader Application**: Material/heatmap shaders applied
3. **Lighting**: Directional + ambient lighting
4. **Post-Processing**: Anti-aliasing, bloom, etc.
5. **Overlay Rendering**: UI elements drawn on top

### Supported Formats

**Export**:
- PNG (screenshots)
- MP4 (video capture)
- OBJ (3D mesh export)
- VTK (scientific visualization)

**Import**:
- Field data from simulation
- Kernel outputs
- Custom mesh geometry

---

## Best Practices

### For Publications
1. Use **Material** or **Heatmap** shading
2. Enable **Axes** for reference
3. High **Grid Density** (30+)
4. Disable **Bounding Box** (cleaner)
5. Export as high-res PNG

### For Real-Time Analysis
1. **Solid** shading for speed
2. Moderate densities
3. Minimal overlays
4. **Perspective** camera for intuition

### For Presentations
1. **Material** shading
2. Enable **Streamlines** or **Isosurfaces** for clarity
3. Smooth camera movements
4. Clear color scales with legends

---

## Troubleshooting

### Issue: Low FPS

**Solutions**:
- Reduce Grid/Particle Density
- Switch to **Solid** or **Wireframe** shading
- Disable advanced features (streamlines, isosurfaces)
- Use **Orthographic** camera

### Issue: Can't See Field

**Solutions**:
- Increase **Field Opacity**
- Check visualization mode matches kernel type
- Verify kernel is active
- Reset view to default

### Issue: Overlays Not Responding

**Solutions**:
- Check for popover conflicts (close other menus)
- Refresh browser
- Check console for errors

### Issue: Wrong Colors

**Solutions**:
- Verify color scale in Display settings
- Check shading mode
- Ensure data range is correct
- Try different visualization mode

---

## Integration with Other Features

### With Experiment Designer
- Visualization mode affects node output displays
- Camera settings persist across tabs
- Export visualizations to report builder

### With Data Panel
- Sampling points from canvas
- Export current frame as data
- Time series of visual metrics

### With Properties Panel
- Adjust kernel parameters
- Real-time visualization updates
- Link invariants to color scales

---

## Resources

- **Video Tutorials**: Canvas navigation basics
- **Example Projects**: Preset visualization setups
- **Color Scale Guide**: Choosing the right palette
- **Performance Profiling**: Optimize your settings

---

The visualization system in Void Nexus is designed to support the full spectrum of physics research, from quantum mechanics to cosmology, all within a unified interface. The corner-positioned overlays keep the canvas clear while providing instant access to powerful visualization tools.
