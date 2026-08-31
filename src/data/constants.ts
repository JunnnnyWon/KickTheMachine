export const APP_VERSION = '1.3.0';

export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;
export const GROUND_Y = 610;
export const WORLD_WIDTH = 3600;
export const EXIT_X = 180;
export const PLAYER_START_X = 3300;
export const MACHINE_X = 3460;
export const SHUTTER_START_X = 3580;
export const PLAYER_BODY_WIDTH = 52;
export const PLAYER_BODY_HEIGHT = 96;
export const PLAYER_SPRITE_WIDTH = 96;
export const PLAYER_SPRITE_HEIGHT = 128;
export const PLAYER_FOOT_PADDING = 16;
export const PLAYER_STAND_BODY_WIDTH = 42;
export const PLAYER_STAND_BODY_HEIGHT = 93;
export const PLAYER_SLIDE_BODY_HEIGHT = 52;
export const PLAYER_FOOT_LINE = 112;
export const OVERHEAD_OBSTACLE_CLEARANCE = 60;
export const PLAYER_DASH_MS = 300;
export const PLAYER_DASH_COOLDOWN_MS = 4000;
export const PLAYER_DASH_SPEED_MULTIPLIER = 1.75;

export const BASE_RUN_SPEED = 260;
export const SHOES_SPEED_PER_LEVEL = 12;
export const RUN_SPEED_MIN = 180;
export const RUN_SPEED_MAX = 330;
export const GRAVITY_Y = 1800;
export const JUMP_VELOCITY = -640;
export const COYOTE_TIME_MS = 100;
export const JUMP_BUFFER_MS = 120;
export const RUN_INPUT_LOCK_MS = 150;

export const CHARGE_FULL_MS = 1200;
export const OVERCHARGE_GRACE_MS = 350;
export const CHARGE_AUTO_RELEASE_MS = CHARGE_FULL_MS + OVERCHARGE_GRACE_MS;
export const PERFECT_MIN = 0.85;
export const PERFECT_MAX = 0.95;
export const WEAK_CLAMP_MAX = 0.25;
export const GOOD_MIN = 0.55;
export const STRONG_MIN = 0.951;
export const WEAK_CLAMP_EFFECTIVE = 0.25;
export const OVERCHARGE_EFFECTIVE = 0.7;
export const KICK_RESOLVE_MS = 850;
export const RUN_TIMEOUT_MS = 18000;
export const SETTLE_MAX_MS = 1200;
export const HIT_INVULNERABILITY_MS = 700;
export const COMBO_WINDOW_MS = 900;
export const BAG_BASE_CAPACITY = 9;
export const BAG_CAPACITY_PER_LEVEL = 2;
export const BAG_PENALTY_BASE = 0.28;
export const BAG_PENALTY_PER_LEVEL = 0.015;
export const LOAD_RATIO_EXPONENT = 1.35;
export const ROUND_INTRO_MS = 500;
export const BAG_FULL_REJECT_MS = 400;
export const BAG_FULL_COOLDOWN_MS = 800;
export const RESULT_PURCHASE_DELAY_MS = 400;
export const RESUME_COUNTDOWN_MS = 3000;

export const CAMERA_FOLLOW_SCREEN_X = 420;
export const PARALLAX_FAR = 0.15;
export const PARALLAX_MID = 0.35;
export const PARALLAX_NEAR = 0.6;
export const KICK_SHAKE_INTENSITY = 0.008;
export const KICK_SHAKE_MS = 180;
export const SHUTTER_SHAKE_INTENSITY = 0.003;
export const SHUTTER_SHAKE_MS = 100;
export const HIT_STOP_MS = 60;

export const SEGMENT_LENGTH = 420;
export const SEGMENT_COUNT = 7;
export const SEGMENT_RIGHT_X = [3300, 2880, 2460, 2040, 1620, 1200, 780] as const;
export const SNACK_MIN_SPACING = 58;
export const CLEAR_EXTRA_SLOT_SPACING = 90;
export const SHUTTER_CAPTURE_GAP = 70;
export const SPAWN_COUNT_MIN = 6;
export const SPAWN_COUNT_MAX = 14;
export const PATTERN_RETRY_LIMIT = 50;
export const KICK_BONUS_PERFECT = 10;
export const FIRST_WIN_BONUS = 25;
export const FAILURE_PAYOUT_RATIO = 0.2;
export const MAX_SHIFT: 5 = 5;
export const SAVE_KEY = 'ktm.save.v1';
export const SAVE_CORRUPT_KEY = 'ktm.save.corrupt.latest';
export const SETTINGS_SAVE_DEBOUNCE_MS = 200;
export const INSTALL_ID_PATTERN = /^[0-9a-f]{8}$/;
export const SNACK_POOL_MAX = 24;
export const OBSTACLE_POOL_MAX = 16;
export const PARTICLE_POOL_MAX = 40;
export const DEVICE_PIXEL_RATIO_MAX = 2;

export const SLOT_CENTER_Y = {
  ground: 586,
  low: 548,
  high: 498,
  premium: 468,
} as const;

export const COMBO_MULTIPLIERS = [1, 1.1, 1.2, 1.3, 1.4] as const;

export const ESCAPE_MULTIPLIERS = [
  { minGap: 600, multiplier: 1.25 },
  { minGap: 350, multiplier: 1.15 },
  { minGap: 150, multiplier: 1.05 },
  { minGap: 0, multiplier: 1 },
] as const;

export const LOAD_WARN_RATIO = 0.6;
export const LOAD_DANGER_RATIO = 0.85;

export const HUD = {
  potential: { x: 40, y: 30, w: 250, h: 80 },
  load: { x: 390, y: 30, w: 500, h: 90 },
  shiftBest: { x: 990, y: 30, w: 250, h: 80 },
  proximity: { x: 260, y: 640, w: 760, h: 50 },
  iconSize: 64,
  result: { w: 1040, h: 610 },
} as const;
