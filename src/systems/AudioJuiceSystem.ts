export type SfxId =
  | 'charge_loop'
  | 'perfect_ding'
  | 'kick_hit'
  | 'alarm_loop'
  | 'jump'
  | 'collect_common'
  | 'collect_rare'
  | 'collect_epic'
  | 'collect_legendary'
  | 'stumble'
  | 'shutter_pulse'
  | 'success'
  | 'fail_slam'
  | 'ui_click';

const FREQ: Record<SfxId, number> = {
  charge_loop: 180,
  perfect_ding: 880,
  kick_hit: 140,
  alarm_loop: 220,
  jump: 420,
  collect_common: 520,
  collect_rare: 640,
  collect_epic: 760,
  collect_legendary: 920,
  stumble: 110,
  shutter_pulse: 160,
  success: 660,
  fail_slam: 70,
  ui_click: 500,
};

export class AudioJuiceSystem {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private lastCommon = 0;
  private voices = 0;
  private chargeOsc: OscillatorNode | null = null;
  private alarmOsc: OscillatorNode | null = null;

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) this.stopLoops();
  }

  unlock(): void {
    try {
      this.ctx ??= new AudioContext();
      void this.ctx.resume();
    } catch {
      this.enabled = false;
    }
  }

  play(id: SfxId, nowMs = 0): void {
    if (!this.enabled) return;
    if (id === 'collect_common' && nowMs - this.lastCommon < 60) return;
    if (this.voices >= 12) return;
    this.unlock();
    const ctx = this.ctx;
    if (!ctx) return;
    if (id === 'collect_common') this.lastCommon = nowMs;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = FREQ[id];
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      this.voices += 1;
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
      osc.onended = () => {
        this.voices = Math.max(0, this.voices - 1);
      };
    } catch {
      this.enabled = false;
    }
  }

  setChargeLoop(active: boolean, pitch = 1): void {
    if (!active) {
      this.chargeOsc?.stop();
      this.chargeOsc = null;
      return;
    }
    this.unlock();
    if (!this.enabled || !this.ctx || this.chargeOsc) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.frequency.value = FREQ.charge_loop * pitch;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      this.chargeOsc = osc;
    } catch {
      this.enabled = false;
    }
  }

  setAlarmLoop(active: boolean): void {
    if (!active) {
      this.alarmOsc?.stop();
      this.alarmOsc = null;
      return;
    }
    this.unlock();
    if (!this.enabled || !this.ctx || this.alarmOsc) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = FREQ.alarm_loop;
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      this.alarmOsc = osc;
    } catch {
      this.enabled = false;
    }
  }

  pauseLoops(): void {
    void this.ctx?.suspend();
  }

  resumeLoops(): void {
    void this.ctx?.resume();
  }

  stopLoops(): void {
    this.setChargeLoop(false);
    this.setAlarmLoop(false);
  }
}
