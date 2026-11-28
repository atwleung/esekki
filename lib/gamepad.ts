// Map standard browser gamepad inputs to Oraksil keyboard codes.

const BUTTON_MAP: { [index: number]: number } = {
  0: 65,  // Cross    -> A
  1: 83,  // Circle   -> S
  2: 68,  // Square   -> D
  3: 90,  // Triangle -> Z
  4: 88,  // L1       -> X
  5: 67,  // R1       -> C
  6: 81,  // L2       -> Q
  7: 87,  // R2       -> W
  8: 49,  // SHARE    -> Coin
  9: 50,  // OPTIONS  -> Start
}

const PRESS_THRESHOLD = 0.5
const RELEASE_THRESHOLD = 0.35

export const readGamepadKeys = (
  previous: Set<number>
): Set<number> => {
  const keys = new Set<number>()

  if (typeof navigator.getGamepads !== 'function') {
    return keys
  }

  const pads = navigator.getGamepads()
  let pad: Gamepad | null = null

  for (let i = 0; i < pads.length; i++) {
    const candidate = pads[i]

    if (
      candidate &&
      candidate.connected &&
      candidate.mapping === 'standard'
    ) {
      pad = candidate
      break
    }
  }

  if (!pad) return keys

  const pressed = (index: number): boolean => {
    const button = pad!.buttons[index]
    return !!button && button.pressed
  }

  const direction = (
    code: number,
    value: number,
    button: number
  ) => {
    const threshold = previous.has(code)
      ? RELEASE_THRESHOLD
      : PRESS_THRESHOLD

    if (value > threshold || pressed(button)) {
      keys.add(code)
    }
  }

  const x = pad.axes[0] || 0
  const y = pad.axes[1] || 0

  direction(38, -y, 12) // UP
  direction(40,  y, 13) // DOWN
  direction(37, -x, 14) // LEFT
  direction(39,  x, 15) // RIGHT

  Object.keys(BUTTON_MAP).forEach(index => {
    const buttonIndex = Number(index)

    if (pressed(buttonIndex)) {
      keys.add(BUTTON_MAP[buttonIndex])
    }
  })

  return keys
}
