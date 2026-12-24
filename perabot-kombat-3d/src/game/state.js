// Finite State Machine tunggal. Semua perpindahan state lewat sini.
export const S = Object.freeze({
  MENU: 'MENU', SELECT: 'SELECT', EXPLORE: 'EXPLORE', COMBAT_INTRO: 'COMBAT_INTRO',
  COMBAT: 'COMBAT', ANIMATING: 'ANIMATING', VICTORY: 'VICTORY', GAME_OVER: 'GAME_OVER', PAUSED: 'PAUSED',
});

const NEXT = {
  MENU: [S.SELECT],
  SELECT: [S.MENU, S.EXPLORE],
  EXPLORE: [S.COMBAT_INTRO, S.PAUSED],
  COMBAT_INTRO: [S.COMBAT, S.PAUSED],
  COMBAT: [S.ANIMATING, S.PAUSED],
  ANIMATING: [S.COMBAT, S.EXPLORE, S.VICTORY, S.GAME_OVER, S.PAUSED],
  VICTORY: [S.EXPLORE, S.SELECT, S.MENU],
  GAME_OVER: [S.EXPLORE, S.SELECT, S.MENU],
  // Dari PAUSED: kembali ke state asal, mengulang level, atau keluar.
  PAUSED: [S.EXPLORE, S.SELECT, S.MENU],
};

export class StateMachine {
  constructor(onChange) {
    this.current = S.MENU;
    this.pausedFrom = null;
    this.onChange = onChange;
  }

  can(to) {
    if (this.current === S.PAUSED && to === this.pausedFrom) return true;
    return NEXT[this.current].includes(to);
  }

  go(to) {
    if (!this.can(to)) return false;
    const from = this.current;
    this.pausedFrom = to === S.PAUSED ? from : null;
    this.current = to;
    this.onChange?.(to, from);
    return true;
  }

  is(a, b, c, d) {
    const s = this.current;
    return s === a || s === b || s === c || s === d;
  }
}
