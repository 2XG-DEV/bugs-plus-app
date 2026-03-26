import { BugPort, Square } from "./domain/domain";

export function checkMouseOverSquare(
  mouseX: number,
  mouseY: number,
  square: Square
) {
  if (
    mouseX < square.x + square.size &&
    mouseX > square.x &&
    mouseY > square.y &&
    mouseY < square.y + square.size
  ) {
    return true;
  } else {
    return false;
  }
}

export function checkValidPorts(from: BugPort, to: BugPort) {
  if (from === BugPort.In && to === BugPort.In) return true;

  if (from === BugPort.Down && to === BugPort.Down) return true;
  if (from === BugPort.Down && to === BugPort.Up) return true;

  if (from === BugPort.Up && to === BugPort.Up) return true;
  if (from === BugPort.Up && to === BugPort.Down) return true;

  if (from === BugPort.Out && to === BugPort.Out) return true;
  if (from === BugPort.Out && to === BugPort.Down) return true;
  if (from === BugPort.Out && to === BugPort.Up) return true;

  if (from === BugPort.Left && to === BugPort.In) return true;
  if (from === BugPort.Left && to === BugPort.Left) return true;
  if (from === BugPort.Left && to === BugPort.Right) return true;

  if (from === BugPort.Right && to === BugPort.In) return true;
  if (from === BugPort.Right && to === BugPort.Right) return true;
  if (from === BugPort.Right && to === BugPort.Left) return true;

  return false;
}
