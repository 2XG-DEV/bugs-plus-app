import React from "react";

import { P5Canvas as ReactP5Wrapper, type Sketch } from "@p5-wrapper/react";
import {
  selectAndMoveNode,
  selectAndDeleteNode,
  addNodeAtMouse,
  selectAndCreateLink,
  selectAndDeleteLink,
  stepIntoNode,
  selectAndStepIntoNode,
} from "../actions";
import { backgroundColor } from "../constants/colors";
import { mainPortSize, screenPadding, nodeSize } from "../constants/sizes";
import { State, OffSets, BugPort } from "../domain/domain";
import { drawMainNode, drawNode, drawConnection } from "../render";

type MyProps = {};
type MyState = {
  xValue: number; // like this
  yValue: number;
};

class Editor extends React.Component<MyProps, MyState> {
  currentAvailableId = 1;

  state: MyState = {
    // optional second annotation for better type inference
    xValue: 0,
    yValue: 0,
  };

  currentState: State = {
    currentMode: "CREATE_NODE",
    selectedNode: null,
    selectedPort: null,
    bug: {
      Type: "root",
      parent: null,
      id: 0,
      xpos: 0,
      ypos: 0,
      bugs: [],
      edges: [],
    },
    moving: false,
    currentBug: null,
    nodePortOffsets: new Map<BugPort, OffSets>(),
    mainPortsOffsets: new Map<BugPort, OffSets>(),
    currentAvailableId: 0,
    memory: new Map<string, number>(),
  };

  sketch: Sketch = (p5) => {
    p5.setup = () => {
      p5.createCanvas(800, 800);

      stepIntoNode(this.currentState.bug, this.currentState);

      this.currentState.mainPortsOffsets.set(BugPort.In, {
        xOff: p5.width * 0.5 - mainPortSize * 0.5,
        yOff: screenPadding - mainPortSize * 0.5,
      });
      this.currentState.mainPortsOffsets.set(BugPort.Left, {
        xOff: p5.width * 0.3 + mainPortSize * 0.5,
        yOff: p5.height - screenPadding * 1.5,
      });
      this.currentState.mainPortsOffsets.set(BugPort.Right, {
        xOff: p5.width - p5.width * 0.3 - mainPortSize * 0.5,
        yOff: p5.height - screenPadding * 1.5,
      });
      this.currentState.mainPortsOffsets.set(BugPort.Out, {
        xOff: screenPadding - mainPortSize * 0.5,
        yOff: p5.height * 0.5 - mainPortSize * 0.5,
      });
      this.currentState.mainPortsOffsets.set(BugPort.Up, {
        xOff: p5.width - screenPadding * 1.5,
        yOff: p5.height * 0.3 - mainPortSize * 0.6,
      });
      this.currentState.mainPortsOffsets.set(BugPort.Down, {
        xOff: p5.width - screenPadding * 1.5,
        yOff: p5.height - p5.height * 0.3,
      });

      this.currentState.nodePortOffsets.set(BugPort.In, { xOff: 25, yOff: -15 });
      this.currentState.nodePortOffsets.set(BugPort.Left, {
        xOff: 10,
        yOff: 70,
      });
      this.currentState.nodePortOffsets.set(BugPort.Right, {
        xOff: 40,
        yOff: 70,
      });
      this.currentState.nodePortOffsets.set(BugPort.Out, { xOff: -15, yOff: 25 });
      this.currentState.nodePortOffsets.set(BugPort.Up, { xOff: 65, yOff: 10 });
      this.currentState.nodePortOffsets.set(BugPort.Down, { xOff: 65, yOff: 45 });
    };

    p5.draw = () => {
      p5.background(backgroundColor);
      drawMainNode(p5, this.currentState);

      const bugToDraw = this.currentState.currentBug;

      bugToDraw!.bugs.forEach((b) => drawNode(b, this.currentState, p5));

      bugToDraw!.edges.forEach((l) => drawConnection(l, this.currentState, p5));

      if (this.currentState.moving && this.currentState.selectedNode) {
        let nodeToMove = this.currentState.currentBug?.bugs.find(
          (e) => e.id === this.currentState.selectedNode!.id
        );
        if (
          p5.mouseX < 800 - (screenPadding + nodeSize) &&
          p5.mouseX > 0 + screenPadding &&
          p5.mouseY < 800 - (screenPadding + nodeSize) &&
          p5.mouseY > 0 + screenPadding
        ) {
          nodeToMove!.xpos = p5.mouseX;
          nodeToMove!.ypos = p5.mouseY;
        }
      }
    };

    p5.mousePressed = () => {
      console.log(this.currentState);
      if (this.currentState.currentMode === "MOVE_NODE") {
        selectAndMoveNode(this.currentState, p5);
      }
      if (this.currentState.currentMode === "DELETE_NODE") {
        selectAndDeleteNode(this.currentState, p5);
      }
      if (this.currentState.currentMode === "CREATE_NODE") {
        addNodeAtMouse(this.currentAvailableId, this.currentState, p5);
        this.currentAvailableId++;
      }
      if (this.currentState.currentMode === "CREATE_LINK") {
        selectAndCreateLink(this.currentState, p5);
      }
      if (this.currentState.currentMode === "DELETE_LINK") {
        selectAndDeleteLink(this.currentState, p5);
      }
      if (this.currentState.currentMode === "STEP_INTO") {
        selectAndStepIntoNode(this.currentState, p5);
      }
    };
  };

  getCircularReplacer = () => {
    const seen = new WeakSet();
    return (key: any, value: any) => {
      if (typeof value === "object" && value !== null) {
        if (seen.has(value)) {
          return;
        }
        seen.add(value);
      }
      return value;
    };
  };

  toggleStepIntoNodeMode = () => {
    this.currentState.currentMode = "STEP_INTO";
  };

  toggleDeleteNodeMode = () => {
    this.currentState.currentMode = "DELETE_NODE";
  };

  toggleMoveNodeMode = () => {
    this.currentState.currentMode = "MOVE_NODE";
  };

  toggleDeleteLinkMode = () => {
    this.currentState.currentMode = "DELETE_LINK";
  };

  toggleCreateNodeMode = () => {
    this.currentState.currentMode = "CREATE_NODE";
  };

  toggleCreateLinkMode = () => {
    this.currentState.currentMode = "CREATE_LINK";
  };

  stepOut = () => {
    if (this.currentState.currentBug!.parent)
      this.currentState.currentBug = this.currentState.currentBug!.parent;
  };

  execute = async () => {
    var myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");

    var raw = JSON.stringify(
      {
        ...this.currentState.bug,
        xValue: this.state.xValue,
        yValue: this.state.yValue,
      },
      function (key, value) {
        if (key === "parent") {
          return null;
        } else {
          return value;
        }
      }
    );

    var requestOptions = {
      method: "POST",
      headers: myHeaders,
      body: raw,
    };

    fetch(`${import.meta.env.VITE_ENGINE_API_URL ?? "http://localhost:8000"}/board`, requestOptions)
      .then((response) => response.json())
      .then(
        (result) => (this.currentState.memory = new Map(Object.entries(result)))
      )
      .catch((error) => console.log("error", error));
  };

  updateInputValueX(evt: React.ChangeEvent<HTMLInputElement>) {
    const val = evt.target.value;

    this.setState({ ...this.state, xValue: Number(val) });
  }

  updateInputValueY(evt: React.ChangeEvent<HTMLInputElement>) {
    const val = evt.target.value;

    this.setState({ ...this.state, yValue: Number(val) });
  }

  render() {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "2rem",
        }}
      >
        <ReactP5Wrapper sketch={this.sketch} />
        <div>
          <div className="data-input">
            <label htmlFor="yValue">Data Input Up</label>
            <input
              id="xValue"
              placeholder="Input Up"
              type="number"
              value={this.state.xValue}
              onChange={(evt) => this.updateInputValueX(evt)}
            />
          </div>
          <div className="data-input">
            <label htmlFor="yValue">Data Input Down</label>
            <input
              id="yValue"
              placeholder="Data down"
              type="number"
              value={this.state.yValue}
              onChange={(evt) => this.updateInputValueY(evt)}
            />
          </div>
          <div className="button-wrapper">
            <button onClick={this.execute}>EXECUTE</button>
            <button onClick={this.toggleCreateNodeMode}>CREATE NODE</button>
            <button onClick={this.toggleCreateLinkMode}>CREATE LINK</button>
            <button onClick={this.toggleDeleteNodeMode}>DELETE NODE</button>
            <button onClick={this.toggleDeleteLinkMode}>DELETE LINK</button>
            <button onClick={this.toggleMoveNodeMode}>MOVE NODE</button>
            <button onClick={this.toggleStepIntoNodeMode}>STEP INTO</button>
            <button onClick={this.stepOut}>STEP OUT</button>
          </div>
        </div>
      </div>
    );
  }
}

export default Editor;
