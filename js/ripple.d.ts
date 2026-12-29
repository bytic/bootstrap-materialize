declare const Ripple: {
  /** Start listening. Runs once automatically when the package is imported. */
  start(): void
  /** Stop listening. */
  stop(): void
  /** Play one wave on `element`. Without coordinates it starts in the center. */
  show(element: HTMLElement, clientX?: number, clientY?: number): void
}

export default Ripple
