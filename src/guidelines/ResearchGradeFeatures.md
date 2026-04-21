# Research-Grade Features Guide

## Overview

Void Nexus includes comprehensive research-grade tools designed to meet the standards of publishable physics research. These features enable proper scientific workflows including data export, convergence validation, real-time analysis, parameter exploration, and full reproducibility.

---

## Features by Category

### 🔬 **Tier 1: Essential Scientific Tools**

#### 1. Scientific Data Export Panel
**Location**: Activity Bar (Download icon) → Left Sidebar  
**Score**: 89/100  
**Purpose**: Export simulation data with full provenance metadata

**Features**:
- Multiple export formats:
  - CSV (universal compatibility)
  - JSON (structured data)
  - HDF5 (scientific standard, hierarchical)
  - VTK (visualization)
  - NetCDF (climate/atmospheric sciences standard)
  
- Precision settings:
  - Single (32-bit, ~7 digits)
  - Double (64-bit, ~15 digits)
  - Quad (128-bit, ~34 digits)

- Automatic provenance capture:
  - Kernel ID and type
  - All parameters
  - Commit hash and seed
  - Software version
  - Gates passed
  - Invariants (mass, energy, momentum)
  - ISO 8601 timestamps

- Export queue with status tracking
- Per-export manifest generation
- Citation metadata
- Custom metadata fields (JSON)

**Use Cases**:
- Exporting time series for external analysis (Python, MATLAB, R)
- Archiving simulation results with full context
- Sharing datasets with collaborators
- Creating reproducible research artifacts

**Best Practices**:
- Always include provenance for research papers
- Use HDF5 for large datasets (>100MB)
- Include custom metadata for experimental context
- Export regularly during long simulations

---

#### 2. Convergence & Error Analysis
**Location**: Activity Bar (TrendingUp icon) → Center Tab  
**Score**: 89/100  
**Purpose**: Validate numerical accuracy and convergence properties

**Features**:
- **Spatial Grid Refinement**:
  - Log-log convergence plots
  - Automatic slope calculation (order p)
  - R² goodness-of-fit
  - Expected: p ≈ 2.0 for 2nd-order schemes
  
- **Temporal Richardson Extrapolation**:
  - Time step refinement analysis
  - Convergence order verification
  - Temporal accuracy validation

- **Stability Analysis**:
  - Lyapunov exponent estimation
  - CFL condition monitoring
  - Stability margin tracking

- **Automated Gate Testing**:
  - Spatial convergence order (threshold: p ≥ 1.8)
  - Spatial convergence R² (threshold: ≥ 0.95)
  - Temporal convergence order (threshold: p ≥ 1.8)
  - Temporal convergence R² (threshold: ≥ 0.95)
  - Lyapunov stability (threshold: λ ≤ 0.01)
  - CFL condition (threshold: ≤ 1.0)

- **Visual Diagnostics**:
  - Log-log scatter plots with regression lines
  - Progress indicators for pass/warning/fail status
  - Per-test detailed breakdowns

- **Export Options**:
  - JSON with all convergence data
  - CSV-compatible format
  - Provenance metadata included

**Use Cases**:
- Verifying numerical implementation correctness
- Generating convergence plots for papers
- Debugging unexpected behavior
- Validating new kernel implementations
- Meeting reviewer requirements for numerical accuracy

**VDM Standards Mapping**:
- Directly implements RESULTS acceptance gates
- Two-grid error analysis: `e_∞(Δt)` and slope `p`
- Slope/R² thresholds from Unification spec
- Lyapunov monotonicity for M-limb analysis

**Interpretation**:
- **Pass (green)**: Meets or exceeds expected thresholds
- **Warning (yellow)**: Close to threshold, monitor carefully
- **Fail (red)**: Does not meet minimum requirements

---

#### 3. Analysis Toolbox
**Location**: Activity Bar (BarChart3 icon) → Center Tab  
**Score**: 86/100  
**Purpose**: Real-time mathematical and statistical analysis during simulations

**Tabs**:

##### **FFT (Spectral Analysis)**
- Power spectrum visualization
- Dominant frequency detection (top 5 peaks)
- Configurable window functions:
  - Hanning (default, good all-around)
  - Hamming (slightly better side-lobe suppression)
  - Blackman (minimal spectral leakage)
  - Rectangular (maximum resolution, more leakage)
- FFT size selection: 128–2048 samples
- Log-scale option for power axis
- Frequency-amplitude table export

**Use Cases**:
- Identifying characteristic frequencies in RD patterns
- Detecting numerical instabilities (high-frequency noise)
- Analyzing wave dispersion relations
- Validating theoretical predictions

##### **Statistics**
- Statistical moments:
  - Mean (1st moment)
  - Variance & Standard Deviation (2nd moment)
  - Skewness (3rd moment) — distribution asymmetry
  - Kurtosis (4th moment) — tail heaviness
  - Min, Max, Range

- Distribution histogram (50 bins)
- Automatic interpretation:
  - Skewness ≈ 0 → symmetric distribution
  - Kurtosis ≈ 3 → normal/Gaussian distribution

**Use Cases**:
- Monitoring field value distributions
- Detecting pattern formation stages
- Identifying phase transitions
- Statistical equilibrium checks

##### **Correlation**
- Autocorrelation function plots
- Configurable lag range (10–500 steps)
- Exponential decay fitting
- Characteristic length/time scale extraction

**Use Cases**:
- Measuring pattern correlation lengths
- Detecting Turing pattern wavelengths
- Analyzing temporal coherence
- Studying pattern stability

##### **Phase Space**
- 2D phase portraits (position vs. velocity)
- Trajectory visualization
- Attractor identification:
  - Closed loops → periodic orbits
  - Spirals → damped/growing oscillations
  - Strange attractors → chaos
  
**Use Cases**:
- Visualizing dynamical system behavior
- Identifying limit cycles
- Detecting bifurcations
- Chaos analysis

**Export**: All tabs export to JSON with provenance and CSV sidecars

---

#### 4. Parameter Sweep Manager
**Location**: Center Tab (Grid3x3 icon)  
**Score**: 85/100  
**Purpose**: Systematic parameter space exploration

**Features**:
- **N-Dimensional Sweep Grids**:
  - Define multiple parameters simultaneously
  - Linear or logarithmic spacing
  - Custom step counts
  - Total run calculation: ∏(steps per parameter)

- **Parameter Configuration**:
  - Min/max range specification
  - Step count control
  - Scale selection (linear/log)
  - Per-parameter metadata

- **Sweep Execution**:
  - Start/pause/resume controls
  - Progress tracking (completed/total runs)
  - Status indicators (pending/running/complete/paused)
  - Parallel execution support (planned)

- **Results Management**:
  - Auto-generate comparison plots
  - Export sweep dataset with provenance
  - Side-by-side run comparison
  - Convergence metrics per run

**Workflow**:
1. Create new sweep with descriptive name
2. Select kernel type
3. Add parameter ranges (e.g., F: 0.02→0.06, 5 steps)
4. Add more parameters for multi-dimensional sweeps
5. Review total run count
6. Start sweep
7. Monitor progress
8. Export results with full provenance

**Use Cases**:
- Gray-Scott F/k parameter exploration
- Klein-Gordon mass/coupling scans
- Dispersion relation validation
- Front speed measurements
- Pattern formation regime mapping

**VDM Standards**:
- Generates entire RESULTS sections (tables + figures)
- Sweep datasets map to gate-driven validation
- Auto-comparison plots for convergence orders
- Full provenance for reproducibility

**Example Sweep**:
```
Kernel: Gray-Scott
Parameters:
  - F: 0.02 → 0.06 (5 steps, linear)
  - k: 0.045 → 0.065 (5 steps, linear)
Total runs: 25

Output: 25 simulations with convergence data,
        exported as sweep_gray_scott_Fk_[timestamp].json
```

---

#### 5. Reproducibility Package Generator
**Location**: Activity Bar (Package icon) → Left Sidebar  
**Score**: 89/100  
**Purpose**: One-click generation of complete reproducibility capsules

**Package Contents**:

##### **Metadata**:
- Package title and author
- Creation date (ISO 8601)
- Description
- Software version

##### **Environment**:
- Dockerfile (Node.js 18 Alpine base)
- Runtime specification
- Dependency list
- Hardware requirements

##### **Experiment**:
- Kernel type and ID
- All parameters
- Random seed
- Git commit hash

##### **Data Files**:
- Input files list
- Output files list
- Checkpoint files
- Expected file formats

##### **Validation**:
- Gates passed
- Convergence order
- Invariants (mass, energy, momentum)

##### **Reproducibility Artifacts**:
- `Dockerfile` — Container definition
- `run.sh` — Execution script
- `README.md` — Complete instructions
- `CITATION.cff` — Citation metadata
- `manifest.json` — Full provenance

**Configuration Options**:
- ☑ Include Dockerfile
- ☑ Include Data Files
- ☑ Include Results & Analysis
- ☑ Include README.md
- ☑ Include CITATION.cff

**Always Included** (non-optional):
- Full provenance (manifest.json)
- Commit hash & seed
- All parameters
- Validation gates passed
- Run instructions
- Environment specification

**Generated README Sections**:
1. Overview (title, author, kernel, description)
2. Contents (file tree)
3. Quick Start (Docker commands)
4. Simulation Parameters (table)
5. Validation Gates (pass criteria)
6. Expected Results (formats and locations)
7. Hardware Requirements
8. Software Dependencies
9. Verification (checksum validation)
10. Citation (BibTeX format)
11. Provenance (commit, timestamp, seed)

**Use Cases**:
- Submitting reproducibility packages with papers
- Archiving simulation configurations
- Sharing experiments with collaborators
- Creating Docker containers for cloud execution
- DOI/Zenodo deposits
- Satisfying journal reproducibility requirements

**Workflow**:
1. Configure package metadata (name, author, description)
2. Select what to include
3. Click "Generate Package"
4. Review preview (README, Dockerfile, provenance)
5. Download bundle (JSON with all files)
6. Extract and use or submit to repository

**Output Format**:
Single JSON bundle containing all files as strings, ready for extraction and deployment.

---

## Feature Access Quick Reference

| Feature | Location | Opens As | Shortcut Plan |
|---------|----------|----------|---------------|
| **Data Export** | Activity Bar (Download) | Left Sidebar | Cmd+Shift+E |
| **Convergence** | Activity Bar (TrendingUp) | Center Tab | Cmd+Shift+C |
| **Analysis Toolbox** | Activity Bar (BarChart3) | Center Tab | Cmd+Shift+A |
| **Parameter Sweeps** | Center Tabs | Center Tab | Cmd+Shift+P |
| **Reproducibility** | Activity Bar (Package) | Left Sidebar | Cmd+Shift+R |

---

## Integration Points

### With Existing Features

#### **Report Builder**:
- Drag convergence plots into reports
- Add FFT analysis figures
- Include sweep comparison tables
- Embed citation metadata

#### **Research API**:
- Link exported datasets to papers
- Auto-generate citations for methods
- Cross-reference equations

#### **File Explorer**:
- Save exports to project folders
- Version control integration
- Checkpoint management

#### **Experiment Designer**:
- Connect sweep nodes to analysis
- Chain convergence checks
- Auto-validate before long runs

---

## Validation Workflows

### **Publication-Ready Workflow**:

```
1. Design Experiment (Experiment Designer)
   ↓
2. Run Convergence Study (Convergence Panel)
   → Verify p ≈ 2.0, R² ≥ 0.95
   ↓
3. Run Parameter Sweep (Sweep Manager)
   → Explore F/k space (25+ runs)
   ↓
4. Analyze Results (Analysis Toolbox)
   → FFT for frequencies
   → Statistics for distributions
   → Phase space for attractors
   ↓
5. Export Data (Data Export Panel)
   → HDF5 with full provenance
   ↓
6. Generate Reproducibility Package
   → Dockerfile + README + manifest
   ↓
7. Build Report (Report Builder)
   → Add figures, equations, citations
   ↓
8. Submit with DOI/Zenodo link
```

---

## VDM Standards Compliance

All research-grade features map directly to VDM (Void Dynamics Metaplectic) standards:

### **Provenance Discipline**:
- Every export includes kernel, parameters, commit, seed
- Timestamps in ISO 8601
- Gates passed/failed logged
- Invariants tracked

### **RESULTS Template Alignment**:
- Convergence plots → Section 3 (Validation)
- Parameter sweeps → Section 4 (Results)
- FFT analysis → Section 5 (Analysis)
- Provenance → Appendix A

### **PROPOSAL Gates**:
- Convergence thresholds (p ≥ 1.8, R² ≥ 0.95)
- Stability criteria (Lyapunov, CFL)
- Mass/energy conservation (ε < 1e-6)

### **Acceptance Criteria**:
- Two-grid error analysis implemented
- Richardson extrapolation automated
- Slope/R² from Unification spec
- Master targets M1–M3 testable

---

## Future Enhancements

### **Planned (High Priority)**:
- [ ] Benchmark Suite with standard test problems
- [ ] Lab Notebook integration (timestamped entries)
- [ ] Checkpoint/Restart system
- [ ] Batch Processing Manager (overnight queues)

### **Planned (Medium Priority)**:
- [ ] Performance Profiler (flame graphs, GPU utilization)
- [ ] Symbolic Math Integration (SymPy/Maxima)
- [ ] Virtual Instruments Panel (oscilloscope UX)
- [ ] Bifurcation Analyzer (continuation methods)

### **Planned (Research)**:
- [ ] Collaboration features (shared workspaces)
- [ ] DOI/Zenodo direct integration
- [ ] GPU/ROCm profiling (AMD-first)
- [ ] Cloud execution (containerized runs)

---

## Troubleshooting

### **Export fails with large datasets**:
- Use HDF5 instead of JSON
- Reduce precision to single (32-bit)
- Export in chunks (checkpoint files)

### **Convergence tests fail**:
- Check CFL condition (should be < 1.0)
- Increase spatial resolution
- Reduce time step
- Verify boundary conditions

### **FFT shows high-frequency noise**:
- Possible numerical instability
- Check CFL condition
- Try smaller time step
- Verify dissipation terms

### **Sweep runs slowly**:
- Reduce parameter steps
- Use coarser grids initially
- Enable parallel execution (future)
- Consider cloud resources

---

## Citation

If you use Void Nexus research-grade features in publications:

```bibtex
@software{voidnexus2024,
  title = {Void Nexus: Research-Grade Physics Simulation Engine},
  author = {Your Team},
  year = {2024},
  version = {0.1.0},
  url = {https://github.com/yourusername/void-nexus},
  note = {Klein-Gordon:Reaction-Diffusion metriplectic dynamics}
}
```

---

## Support

For research-grade feature questions:
- GitHub Issues: [void-nexus/issues](https://github.com/yourusername/void-nexus/issues)
- Email: research@voidnexus.dev
- Docs: [voidnexus.dev/docs/research](https://voidnexus.dev/docs/research)

**Last Updated**: 2024-11-09  
**Version**: 0.1.0  
**Status**: Production-ready research tools
