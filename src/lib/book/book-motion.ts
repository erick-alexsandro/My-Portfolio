export type BookPose = { yaw: number; pitch: number };

type Hinge = { angle: number; velocity: number };
export type BookHinges = { cover: Hinge; upper: Hinge; lower: Hinge };

export const initialBookPose: BookPose = { yaw: -12, pitch: 8 };

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function restingBookHinges({ yaw, pitch }: BookPose): BookHinges {
  const radians = Math.PI / 180;
  const turn = (1 - Math.cos((yaw - initialBookPose.yaw) * radians)) / 2;
  const tilt = Math.sin(Math.abs(pitch - initialBookPose.pitch) * radians) ** 2;
  const opening = 3 + 39 * (turn + (1 - turn) * tilt * 0.45);

  return {
    cover: { angle: opening, velocity: 0 },
    upper: { angle: opening * 0.5, velocity: 0 },
    lower: { angle: opening * 0.12, velocity: 0 },
  };
}

function advanceHinge(
  hinge: Hinge,
  target: number,
  stiffness: number,
  damping: number,
  limit: number,
  seconds: number,
): Hinge {
  const acceleration =
    stiffness * (clamp(target, 0, limit) - hinge.angle) -
    damping * hinge.velocity;
  const velocity = hinge.velocity + acceleration * seconds;
  const angle = clamp(hinge.angle + velocity * seconds, 0, limit);
  return {
    angle,
    velocity:
      (angle === 0 && velocity < 0) || (angle === limit && velocity > 0)
        ? 0
        : velocity,
  };
}

export function advanceBookHinges(
  hinges: BookHinges,
  rest: BookHinges,
  drive: number,
  seconds: number,
): BookHinges {
  // Individual springs model the cover and the page stacks lagging behind the book.
  // Limit each stack by its neighbour so that the hinges cannot cross.
  const cover = advanceHinge(
    hinges.cover,
    rest.cover.angle + drive * 38,
    170,
    16,
    68,
    seconds,
  );
  const upper = advanceHinge(
    hinges.upper,
    rest.upper.angle + drive * 30,
    95,
    12,
    cover.angle * 0.98,
    seconds,
  );
  const lower = advanceHinge(
    hinges.lower,
    rest.lower.angle + drive * 18,
    58,
    10,
    upper.angle * 0.95,
    seconds,
  );
  return { cover, upper, lower };
}

export function bookHingesSettled(hinges: BookHinges, rest: BookHinges) {
  return (["cover", "upper", "lower"] as const).every(
    (key) =>
      Math.abs(hinges[key].angle - rest[key].angle) < 0.05 &&
      Math.abs(hinges[key].velocity) < 0.25,
  );
}
