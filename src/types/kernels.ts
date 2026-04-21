// Core kernel type definitions for VDM physics engine
export type KernelFamily = 
  | 'ReactionDiffusion'
  | 'KleinGordon'
  | 'TelegraphTransport'
  | 'AgencyField'
  | 'Connectome'
  | 'Topology'
  | 'MetriplecticCore'
  | 'QuantumModel'
  | 'NBody'
  | 'StateEncoding'
  | 'FinanceOption'
  | 'CFDLinearSolver'
  | 'TachyonCondensation'
  | 'MemorySteering'
  | 'ConvectionRB'
  | 'HMC';

export interface KernelParams {
  [key: string]: number;
}

export interface KernelInvariants {
  energy?: number;
  entropy?: number;
  lyapunov?: number;
  mass?: number;
  momentum?: number;
  [key: string]: number | undefined;
}

export interface KernelState {
  field: Float32Array;
  auxiliary?: Float32Array[];
  time: number;
  invariants: KernelInvariants;
}

export interface EquationMetadata {
  id: string;
  name: string;
  family: KernelFamily;
  description: string;
  outputs: string[];
  invariants: string[];
  status: 'PROVEN' | 'PLAUSIBLE' | 'ACTIVE' | 'SPEC';
}

// Equation registry - maps VDM-E-XXX to kernel families
export const EQUATION_REGISTRY: Record<string, EquationMetadata> = {
  'VDM-E-015': {
    id: 'VDM-E-015',
    name: 'Reaction-Diffusion Gradient Flow',
    family: 'ReactionDiffusion',
    description: 'Overdamped limit: ∂ₜφ = D∇²φ + f(φ)',
    outputs: ['φ(x,t) field', 'Pattern wavelength'],
    invariants: ['Lyapunov functional', 'Mass conservation'],
    status: 'PROVEN',
  },
  'VDM-E-014': {
    id: 'VDM-E-014',
    name: 'Klein-Gordon Form',
    family: 'KleinGordon',
    description: '∂ₜₜφ - c²∇²φ + V\'(φ) = 0',
    outputs: ['φ(x,t) field', 'Energy density', 'Momentum density'],
    invariants: ['Total energy', 'Total momentum'],
    status: 'PLAUSIBLE',
  },
  'VDM-E-062': {
    id: 'VDM-E-062',
    name: 'Telegraph Transport',
    family: 'TelegraphTransport',
    description: 'τᵤ∂ₜₜu + ∂ₜu = c²∇²u - ∂V/∂u',
    outputs: ['u(x,t) density', 'flux J(x)', 'Wave fronts'],
    invariants: ['Causality speed bound', 'Fisher info bound'],
    status: 'PLAUSIBLE',
  },
  'VDM-E-001': {
    id: 'VDM-E-001',
    name: 'Agency Field Evolution',
    family: 'AgencyField',
    description: '∂ₜC = D∇²C - γC + S(x,t)',
    outputs: ['C(x,t) field', 'Agency charge Q_C'],
    invariants: ['Regional budget', 'Flux balance'],
    status: 'PLAUSIBLE',
  },
  'VDM-E-104': {
    id: 'VDM-E-104',
    name: 'Metriplectic Evolution',
    family: 'MetriplecticCore',
    description: 'ẋ = {x,H}_J + (x,S)_M with degeneracies',
    outputs: ['Energy H', 'Entropy S', 'Casimir invariants'],
    invariants: ['M∇H=0', 'J∇S=0', 'H-theorem'],
    status: 'ACTIVE',
  },
};
