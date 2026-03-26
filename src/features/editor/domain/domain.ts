export enum BugPort {
  In = "In",
  Out = "Out",
  Left = "Left",
  Right = "Right",
  Up = "Up",
  Down = "Down",
}

export enum ConnectionType {
  Data = "Data",
  Control = "Control",
}

export interface Square {
  x: number;
  y: number;
  size: number;
}

export interface Bug {
  id: number;
  parent: Bug | null;
  xpos: number;
  ypos: number;
  bugs: Bug[];
  edges: Edge[];
  Type: string;
}

export interface Edge {
  from_: {
    bugId: number;
    port: BugPort;
  };
  to: {
    bugId: number;
    port: BugPort;
  };
  Type: ConnectionType;
}

export interface OffSets {
  xOff: number;
  yOff: number;
}

export interface State {
  bug: Bug;
  moving: boolean;
  currentBug: Bug | null;
  nodePortOffsets: Map<BugPort, OffSets>;
  mainPortsOffsets: Map<BugPort, OffSets>;
  selectedPort: BugPort | null;
  selectedNode: Bug | null;
  currentMode: string;
  currentAvailableId: number;
  memory: Map<string, number>;
}

export interface SketchState {
  mouseX: number;
  mouseY: number;
  screenSize: number;
}
