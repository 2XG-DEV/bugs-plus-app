import p5Types from "p5"; //Import this for typechecking and intellisense
import { getValueAtPort } from "./actions";

import {
  mainNodeColor,
  backgroundColor,
  portColor,
  nodeColor,
} from "./constants/colors";

import { screenPadding, mainPortSize, portSize } from "./constants/sizes";

import { Edge, Bug, OffSets, State } from "./domain/domain";

import { checkMouseOverSquare } from "./utils";

export function drawMainNode(p5: p5Types, state: State) {
  p5.fill(mainNodeColor);
  p5.square(screenPadding, screenPadding, p5.width - screenPadding * 2, 20);

  for (const [key, value] of state.mainPortsOffsets) {
    let xpos = value.xOff;
    let ypos = value.yOff;
    if (
      checkMouseOverSquare(p5.mouseX, p5.mouseY, {
        x: xpos,
        y: ypos,
        size: mainPortSize,
      })
    ) {
      p5.fill(mainNodeColor);
    } else if (
      state.currentBug?.id === state.selectedNode?.id &&
      state.selectedPort === key
    ) {
      p5.fill(backgroundColor);
    } else {
      p5.fill(portColor);
    }
    let val = getValueAtPort(state.memory, 0, key);
    if (val || val === 0) {
      p5.push();
      p5.textSize(32);
      p5.fill(255, 255, 255);
      p5.text(val, xpos, ypos);
      p5.pop();
    }
    p5.square(xpos, ypos, mainPortSize, 10);
  }
}

export function drawConnection(connection: Edge, state: State, p5: p5Types) {
  let fromNode;
  let toNode;
  if (connection.from_.bugId === state.currentBug?.id) {
    const { xOff, yOff } = state.mainPortsOffsets.get(
      connection.from_.port
    ) as OffSets;
    const toNode = state.currentBug.bugs.find(
      (e) => e.id === connection.to.bugId
    );
    let v0 = p5.createVector(
      xOff + mainPortSize * 0.5,
      yOff + mainPortSize * 0.5
    );
    let v1 = p5.createVector(
      toNode!.xpos +
        (state.nodePortOffsets.get(connection.to.port) as OffSets).xOff +
        portSize * 0.5,
      toNode!.ypos +
        (state.nodePortOffsets.get(connection.to.port) as OffSets).yOff +
        portSize * 0.5
    );
    drawArrow(v0, v1, "#fff", p5);

    return;
  }
  if (connection.to.bugId === state.currentBug?.id) {
    const x = (state.mainPortsOffsets.get(connection.to.port) as OffSets).xOff;
    const y = (state.mainPortsOffsets.get(connection.to.port) as OffSets).yOff;
    const fromNode = state.currentBug?.bugs.find(
      (e) => e.id === connection.from_.bugId
    );
    let v0 = p5.createVector(x + mainPortSize * 0.5, y + mainPortSize * 0.5);
    let v1 = p5.createVector(
      fromNode!.xpos +
        (state.nodePortOffsets.get(connection.from_.port) as OffSets).xOff +
        portSize * 0.5,
      fromNode!.ypos +
        (state.nodePortOffsets.get(connection.from_.port) as OffSets).yOff +
        portSize * 0.5
    );
    drawArrow(v1, v0, "#fff", p5);
    return;
  }

  fromNode = state.currentBug?.bugs.find(
    (e) => e.id === connection.from_.bugId
  );
  toNode = state.currentBug?.bugs.find((e) => e.id === connection.to.bugId);
  if (fromNode && toNode) {
    let v0 = p5.createVector(
      fromNode.xpos +
        (state.nodePortOffsets.get(connection.from_.port) as OffSets).xOff +
        portSize * 0.5,
      fromNode.ypos +
        (state.nodePortOffsets.get(connection.from_.port) as OffSets).yOff +
        portSize * 0.5
    );
    let v1 = p5.createVector(
      toNode.xpos +
        (state.nodePortOffsets.get(connection.to.port) as OffSets).xOff +
        portSize * 0.5,
      toNode.ypos +
        (state.nodePortOffsets.get(connection.to.port) as OffSets).yOff +
        portSize * 0.5
    );
    drawArrow(v0, v1, "#fff", p5);
  }
}

export function drawNodePorts(node: Bug, state: State, p5: p5Types) {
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
      p5.fill(mainNodeColor);
    } else if (
      node.id === state.selectedNode?.id &&
      state.selectedPort === key
    ) {
      p5.fill(backgroundColor);
    } else {
      p5.fill(portColor);
    }
    p5.square(xpos, ypos, 25, 10);
    let val = getValueAtPort(state.memory, node.id, key);
    if (val || val === 0) {
      p5.textSize(32);
      p5.fill(255, 255, 255);
      p5.text(val, xpos, ypos);
    }
  }
}

export function drawArrow(
  base: p5Types.Vector,
  vec: p5Types.Vector,
  myColor: string,
  p5: p5Types
) {
  p5.push();
  p5.stroke(myColor);
  p5.strokeWeight(1);
  p5.fill(myColor);
  p5.translate(base.x, base.y);

  p5.line(0, 0, vec.x - base.x, vec.y - base.y);
  let vec2 = vec.sub(base);
  p5.rotate(vec2.heading());
  let arrowSize = 7;
  p5.translate(vec.mag() - arrowSize, 0);
  p5.triangle(0, arrowSize / 2, 0, -arrowSize / 2, arrowSize, 0);
  p5.pop();
}

export function drawNode(node: Bug, state: State, p5: p5Types) {
  p5.strokeWeight(1);
  p5.fill(nodeColor);
  p5.square(node.xpos, node.ypos, 80, 20);
  drawNodePorts(node, state, p5);
}
