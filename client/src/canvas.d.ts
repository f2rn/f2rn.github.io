interface CanvasNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'text' | 'file' | 'link' | 'group';
  file?: string;
  text?: string;
  url?: string;
  color?: string;
}

interface CanvasEdge {
  id: string;
  fromNode: string;
  toNode: string;
  fromSide?: 'top' | 'right' | 'bottom' | 'left';
  toSide?: 'top' | 'right' | 'bottom' | 'left';
  label?: string;
  color?: string;
}

declare module '*.canvas' {
  const value: { nodes: CanvasNode[]; edges: CanvasEdge[] };
  export default value;
}
