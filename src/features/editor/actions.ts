import {
  screenPadding,
  nodeSize,
  mousePadding,
  mainPortSize,
} from "./constants/sizes";
import { Bug, BugPort, ConnectionType, State } from "./domain/domain";
import { checkMouseOverSquare, checkValidPorts } from "./utils";

import p5Types from "p5"; //Import this for typechecking and intellisense

export function addNode(state: State, bug: Bug, p5: p5Types) {
  if (!checkValidPositionAtMouse(state, p5)) return;
  if (state.currentBug) state.currentBug.bugs.push(bug);
}

function deleteAllNodeConnections(id: number, state: State) {
  if (state.currentBug)
    state.currentBug.edges = state.currentBug?.edges.filter(
      (e) => !(e.from_.bugId === id || e.to.bugId === id)
    );
}

function deleteNode(id: number, state: State) {
  deleteAllNodeConnections(id, state);
  if (state.currentBug)
    state.currentBug.bugs = state.currentBug.bugs.filter((e) => e.id !== id);
  if (state.currentBug?.bugs.length === 0 && state.currentBug.Type !== "root") {
    state.currentBug.Type = "plus";
  }
}

function deletePortConnection(fromNode: Bug, fromPort: string, state: State) {
  if (state.currentBug)
    state.currentBug.edges = state.currentBug.edges.filter(
      (e) => !(e.from_.bugId === fromNode.id && fromPort === e.from_.port)
    );
}

export function addNodeAtMouse(id: number, state: State, p5: p5Types) {
  if (state.currentBug?.parent !== null) {
    state.currentBug!.Type = "nested";
  }
  addNode(
    state,
    {
      Type: "plus",
      parent: state.currentBug,
      id,
      xpos: p5.mouseX,
      ypos: p5.mouseY,
      bugs: [],
      edges: [],
    },
    p5
  );
}

export function stepIntoNode(bug: Bug, state: State) {
  state.currentBug = bug;
}

export function selectAndStepIntoNode(state: State, p5: p5Types) {
  let nodeToStepInto = getNodeAtMouse(state, p5);
  if (nodeToStepInto) {
    stepIntoNode(nodeToStepInto, state);
  }
}

export function selectAndDeleteLink(state: State, p5: p5Types) {
  const { node: selectedNode, port: selectedPort } = getPortAtMouse(state, p5);

  if (selectedNode && selectedPort) {
    deletePortConnection(selectedNode as Bug, selectedPort as string, state);
  }
}

export function selectAndDeleteNode(state: State, p5: p5Types) {
  let nodeToDelete = getNodeAtMouse(state, p5);
  if (nodeToDelete) {
    deleteNode(nodeToDelete.id, state);
  }
}

export function selectAndCreateLink(state: State, p5: p5Types) {
  let { node, port } = getPortAtMouse(state, p5);
  if (node === null || state.selectedPort === null) {
    if (node && port) {
      state.selectedNode = node;
      state.selectedPort = port;
    }
  } else {
    let { node: secondNode, port: secondPort } = getPortAtMouse(state, p5);

    if (secondNode && secondPort)
      if (
        !checkValidPorts(state.selectedPort, secondPort) ||
        state.selectedNode?.id === secondNode.id
      ) {
        state.selectedNode = null;
        state.selectedPort = null;
      } else if (state.currentBug && state.selectedNode) {
        let connType;
        if (
          state.selectedPort === BugPort.Down ||
          state.selectedPort === BugPort.Up ||
          state.selectedPort === BugPort.Out
        )
          connType = ConnectionType.Data;
        else connType = ConnectionType.Control;
        state.currentBug.edges.push({
          from_: {
            bugId: state.selectedNode.id,
            port: state.selectedPort,
          },
          to: {
            bugId: secondNode.id,
            port: secondPort,
          },
          Type: connType,
        });
      }
    state.selectedNode = null;
    state.selectedPort = null;
  }
}

export function selectAndMoveNode(state: State, p5: p5Types) {
  if (!state.moving) {
    state.selectedNode = getNodeAtMouse(state, p5);
    if (state.selectedNode) {
      state.moving = true;
    }
  } else {
    state.selectedNode = null;
    state.moving = false;
  }
}

export function checkMouseInsideScreenPadding(state: State, p5: p5Types) {
  return checkMouseOverSquare(p5.mouseX, p5.mouseY, {
    x: screenPadding,
    y: screenPadding,
    size: p5.width - screenPadding * 2,
  });
}

export function checkMouseOverNodePadding(
  state: State,
  node: Bug,
  p5: p5Types
) {
  if (
    p5.mouseX <
      node.xpos - (nodeSize / 2 + mousePadding / 2) + nodeSize + mousePadding &&
    p5.mouseX > node.xpos - (nodeSize / 2 + mousePadding / 2) &&
    p5.mouseY > node.ypos - (nodeSize / 2 + mousePadding / 2) &&
    p5.mouseY <
      node.ypos - (nodeSize / 2 + mousePadding / 2) + nodeSize + mousePadding
  ) {
    return true;
  } else {
    return false;
  }
}

export function getNodeAtMouse(state: State, p5: p5Types) {
  if (state.currentBug)
    for (const bug of state.currentBug.bugs) {
      if (
        checkMouseOverSquare(p5.mouseX, p5.mouseY, {
          x: bug.xpos,
          y: bug.ypos,
          size: 80,
        })
      ) {
        return bug;
      }
    }
  return null;
}

export function getPortAtMouse(
  state: State,
  p5: p5Types
): { node: Bug | null; port: BugPort | null } {
  for (const [key, value] of state.mainPortsOffsets) {
    if (
      checkMouseOverSquare(p5.mouseX, p5.mouseY, {
        x: value.xOff,
        y: value.yOff,
        size: mainPortSize,
      })
    ) {
      return { node: state.currentBug, port: key };
    }
  }

  if (state.currentBug)
    for (const node of state.currentBug.bugs) {
      for (const [key, value] of state.nodePortOffsets) {
        let xpos = node.xpos + value.xOff;
        let ypos = node.ypos + value.yOff;
        if (
          checkMouseOverSquare(p5.mouseX, p5.mouseY, {
            x: xpos,
            y: ypos,
            size: 20,
          })
        ) {
          return { node, port: key };
        }
      }
    }

  return { node: null, port: null };
}

export function checkValidPositionAtMouse(state: State, p5: p5Types) {
  if (!checkMouseInsideScreenPadding(state, p5)) return false;
  if (state.currentBug)
    for (const n of state.currentBug.bugs) {
      if (checkMouseOverNodePadding(state, n, p5)) return false;
    }
  return true;
}

export function toggleDeleteNodeMode(state: State) {
  state.currentMode = "DELETE_NODE";
}

export function toggleMoveNodeMode(state: State) {
  state.currentMode = "MOVE_NODE";
}

export function toggleDeleteLinkMode(state: State) {
  state.currentMode = "DELETE_LINK";
}

export function toggleCreateNodeMode(state: State) {
  state.currentMode = "CREATE_NODE";
}

export function toggleCreateLinkMode(state: State) {
  state.currentMode = "CREATE_LINK";
}

export function getValueAtPort(
  memory: Map<string, number>,
  bugId: number,
  port: BugPort
): number | undefined {
  return memory.get(bugId + "_" + port);
}
