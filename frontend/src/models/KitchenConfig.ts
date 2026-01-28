export interface Room {
  width: number; // mm
  depth: number; // mm
}

export interface Run {
  wall: "north" | "south" | "east" | "west";
  length: number; // mm
}

export interface Cabinet {
  type: "base" | "sink";
  width: number; // mm
}

export interface Style {
  finish: string;
  benchtop: string;
  handle: string;
  wallColor: string;
}

export interface KitchenConfig {
  room: Room;
  run: Run;
  cabinets: Cabinet[];
  style: Style;
}
