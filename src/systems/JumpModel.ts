import { COYOTE_TIME_MS, JUMP_BUFFER_MS } from '../data/constants.ts';

export class JumpModel {
  private grounded = true;
  private coyoteUntil = 0;
  private bufferUntil = 0;
  private jumpsUsed = 0;

  reset(): void {
    this.grounded = true;
    this.coyoteUntil = 0;
    this.bufferUntil = 0;
    this.jumpsUsed = 0;
  }

  setGrounded(grounded: boolean, nowMs: number): boolean {
    if (this.grounded && !grounded) {
      this.coyoteUntil = nowMs + COYOTE_TIME_MS;
    }
    if (!this.grounded && grounded) {
      this.jumpsUsed = 0;
      const shouldJump = this.bufferUntil > nowMs;
      this.bufferUntil = 0;
      this.grounded = true;
      if (shouldJump) {
        this.grounded = false;
        this.jumpsUsed = 1;
      }
      return shouldJump;
    }
    this.grounded = grounded;
    return false;
  }

  requestJump(nowMs: number): boolean {
    if (this.grounded || nowMs <= this.coyoteUntil) {
      this.grounded = false;
      this.jumpsUsed = 1;
      this.coyoteUntil = 0;
      this.bufferUntil = 0;
      return true;
    }
    if (this.jumpsUsed < 2) {
      this.jumpsUsed += 1;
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
