import Phaser from 'phaser';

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

const FILE_GAIN: Partial<Record<SfxId, number>> = {
  charge_loop: 0.25,
  alarm_loop: 0.25,
  kick_hit: 0.45,
  fail_slam: 0.45,
  collect_common: 0.28,
};

export class AudioJuiceSystem {
  private scene: Phaser.Scene | null = null;
  private enabled = true;
  private lastCommon = 0;
  private voices = 0;
  private commonVoices = 0;
  private charge: Phaser.Sound.BaseSound | undefined;
  private alarm: Phaser.Sound.BaseSound | undefined;
  private ctx: AudioContext | null = null;

  attach(scene: Phaser.Scene): void {
    this.scene = scene;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) this.stopLoops();
  }

  unlock(): void {
    try {
      this.scene?.sound.unlock();
      this.ctx ??= new AudioContext();
      void this.ctx.resume();
    } catch {
      this.enabled = false;
    }
  }

  play(id: SfxId, nowMs = 0): void {
    if (!this.enabled) return;
    if (id === 'collect_common' && nowMs - this.lastCommon < 60) return;
    if (id === 'collect_common' && this.commonVoices >= 3) return;
    if (this.voices >= 12) return;
    if (id === 'collect_common') this.lastCommon = nowMs;
    const key = `sfx-${id}`;
    const scene = this.scene;
    const onDone = (): void => {
      this.voices = Math.max(0, this.voices - 1);
      if (id === 'collect_common') this.commonVoices = Math.max(0, this.commonVoices - 1);
    };
    if (scene?.cache.audio.exists(key)) {
      this.voices += 1;
      if (id === 'collect_common') this.commonVoices += 1;
      const sound = scene.sound.add(key, { volume: FILE_GAIN[id] ?? 0.32 });
      sound.once('complete', () => {
        onDone();
        sound.destroy();
      });
      sound.play();
      return;
    }
    this.voices += 1;
    if (id === 'collect_common') this.commonVoices += 1;
    this.playOsc();
    window.setTimeout(onDone, 120);
  }

  setChargeLoop(active: boolean, pitch = 1): void {
    if (!active) {
      this.charge?.stop();
      this.charge?.destroy();
      this.charge = undefined;
      return;
    }
    this.unlock();
    if (!this.enabled) return;
    const scene = this.scene;
    if (this.charge?.isPlaying) {
      this.setRate(this.charge, pitch);
      return;
    }
    if (scene?.cache.audio.exists('sfx-charge_loop')) {
      this.charge = scene.sound.add('sfx-charge_loop', {
        loop: true,
        volume: 0.25,
        rate: pitch,
      });
      this.charge.play();
    }
  }

  setAlarmLoop(active: boolean, pitch = 1): void {
    if (!active) {
      this.alarm?.stop();
      this.alarm?.destroy();
      this.alarm = undefined;
      return;
    }
    this.unlock();
    if (!this.enabled) return;
    const scene = this.scene;
    if (this.alarm?.isPlaying) {
      this.setRate(this.alarm, pitch);
      return;
    }
    if (scene?.cache.audio.exists('sfx-alarm_loop')) {
      this.alarm = scene.sound.add('sfx-alarm_loop', {
        loop: true,
        volume: 0.25,
        rate: pitch,
      });
      this.alarm.play();
    }
  }

  pauseLoops(): void {
    this.charge?.pause();
    this.alarm?.pause();
  }

  resumeLoops(): void {
    if (this.charge && !this.charge.isPlaying) this.charge.resume();
    if (this.alarm && !this.alarm.isPlaying) this.alarm.resume();
  }

  stopLoops(): void {
    this.setChargeLoop(false);
    this.setAlarmLoop(false);
  }

  private setRate(sound: Phaser.Sound.BaseSound, pitch: number): void {
    const web = sound as Phaser.Sound.WebAudioSound;
    if (typeof web.setRate === 'function') {
      web.setRate(pitch);
      return;
    }
    if ('rate' in web) web.rate = pitch;
  }

  private playOsc(): void {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 440;
      gain.gain.value = 0.06;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch {
      this.enabled = false;
    }
  }
}
