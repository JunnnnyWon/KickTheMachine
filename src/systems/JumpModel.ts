import { COYOTE_TIME_MS, JUMP_BUFFER_MS } from '../data/constants.ts';

export class JumpModel {
  private grounded = true;
  private coyoteUntil = 0;
  private bufferUntil = 0;
  private air = false;
  private jumped = false;

  reset(): void {
    this.grounded = true;
    this.coyoteUntil = 0;
    this.bufferUntil = 0;
    this.air = false;
    this.jumped = false;
  }

  setGrounded(grounded: boolean, nowMs: number): boolean {
    if (this.grounded && !grounded) {
      this.coyoteUntil = nowMs + COYOTE_TIME_MS;
    }
    if (!this.grounded && grounded) {
      this.air = false;
      this.jumped = false;
      const shouldJump = this.bufferUntil > nowMs;
      this.bufferUntil = 0;
      this.grounded = true;
      return shouldJump;
    }
    this.grounded = grounded;
    return false;
  }

  requestJump(nowMs: number): boolean {
    if (this.air && this.jumped) {
      this.bufferUntil = nowMs + JUMP_BUFFER_MS;
      return false;
    }
    if (this.grounded || nowMs <= this.coyoteUntil) {
      this.grounded = false;
      this.air = true;
      this.jumped = true;
      this.coyoteUntil = 0;
      this.bufferUntil = 0;
      return true;
    }
    this.bufferUntil = nowMs + JUMP_BUFFER_MS;
    return false;
  }

  clearBuffers(): void {
    this.bufferUntil = 0;
    this.coyoteUntil = 0;
  }
}
