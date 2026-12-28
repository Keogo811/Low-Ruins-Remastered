// La peur monte, trahit le joueur, et ne redescend que lentement.
export class Peur {
  niveau = 0;
  vider() { this.niveau = 0; }
  /** Rendre un coup rend du cran : la peur tombe d'un bloc. */
  defouler(f = 1) { this.niveau = Math.max(0, this.niveau * (1 - 0.65 * f) - 0.08 * f); }
  choc(f: number) { this.niveau = Math.min(1, this.niveau + f); }
  avancer(dt: number, menace: number, fuit: boolean) { const but = Math.min(1, menace + (fuit ? 0.2 : 0)); this.niveau += (but - this.niveau) * (1 - Math.exp(-dt * (but > this.niveau ? 0.6 : 0.13))); }
}
