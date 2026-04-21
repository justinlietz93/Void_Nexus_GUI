/**
 * Node-based Experiment Designer Type Definitions
 */

export type NodePortType = 'number' | 'vector' | 'field' | 'boolean' | 'data' | 'trigger';

export interface NodePort {
  id: string;
  name: string;
  type: NodePortType;
  isInput: boolean;
  isConnected: boolean;
  value?: any;
}

export interface NodeConnection {
  id: string;
  sourceNodeId: string;
  sourcePortId: string;
  targetNodeId: string;
  targetPortId: string;
  type: NodePortType;
}

export interface NodePosition {
  x: number;
  y: number;
}

export interface NodeData {
  [key: string]: any;
}

export type NodeCategory = 'instrument' | 'gate' | 'storage' | 'math' | 'kernel' | 'custom';

export interface ExperimentNode {
  id: string;
  type: string;
  category: NodeCategory;
  label: string;
  position: NodePosition;
  inputs: NodePort[];
  outputs: NodePort[];
  data: NodeData;
  color?: string;
  description?: string;
}

export interface CustomNodeDefinition {
  id: string;
  type: string;
  name: string;
  category: NodeCategory;
  description: string;
  color: string;
  inputs: Omit<NodePort, 'id' | 'isConnected'>[];
  outputs: Omit<NodePort, 'id' | 'isConnected'>[];
  defaultData: NodeData;
  icon?: string;
}

export interface ExperimentGraph {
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
