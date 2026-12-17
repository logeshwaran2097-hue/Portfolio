// Centralized Character Animation Controller for Scene 02.
// Supports transparent WebM video clips per animation state when supplied under
// public/tools/char/, and falls back cleanly to subtle static-character
// parallax, breathing, and lighting response using public/tools/figure.png
// when those assets are not yet present.

export const CHAR_STATES = {
  WALK_IN: 'WALK_IN',
  STAND: 'STAND',
  IDLE: 'IDLE',
  LOOK_LEFT: 'LOOK_LEFT',
  LOOK_RIGHT: 'LOOK_RIGHT',
  LOOK_UP: 'LOOK_UP',
  PRESENT_LEFT: 'PRESENT_LEFT',
  PRESENT_RIGHT: 'PRESENT_RIGHT',
  RETURN_IDLE: 'RETURN_IDLE',
  WALK_OUT: 'WALK_OUT',
};

export const REQUIRED_CHAR_CLIPS = {
  [CHAR_STATES.WALK_IN]: 'public/tools/char/walk-in.webm',
  [CHAR_STATES.IDLE]: 'public/tools/char/idle.webm',
  [CHAR_STATES.LOOK_LEFT]: 'public/tools/char/look-left.webm',
  [CHAR_STATES.LOOK_RIGHT]: 'public/tools/char/look-right.webm',
  [CHAR_STATES.LOOK_UP]: 'public/tools/char/look-up.webm',
  [CHAR_STATES.PRESENT_LEFT]: 'public/tools/char/present-left.webm',
  [CHAR_STATES.PRESENT_RIGHT]: 'public/tools/char/present-right.webm',
  [CHAR_STATES.WALK_OUT]: 'public/tools/char/walk-out.webm',
};

export const REQUIRED_CHAR_MODEL = 'public/tools/char/logeshwaran.glb';

const damp = (cur, target, rate, dt) =>
  cur + (target - cur) * (1 - Math.exp(-rate * dt));

export class CharacterController {
  constructor() {
    this.state = CHAR_STATES.IDLE;
    this.prevState = CHAR_STATES.IDLE;
    this.stateTime = 0;
    this.blend = 1;
    this.mode = 'static-fallback';
    this.videos = {};
    this.activeVideo = null;
    this.missingAssets = [];
    this.paused = false;
    this.reduced = false;

    // Smoothly damped pose parameters for subtle fallback motion & lighting
    this.pose = {
      lookX: 0,
      lookY: 0,
      turnY: 0,
      leanX: 0,
      scaleMul: 1,
      opacityMul: 1,
      presentSide: 0,
    };
    this.target = { x: 0, y: 0 };
  }

  async init(reduced = false) {
    this.reduced = reduced;
    const entries = Object.entries(REQUIRED_CHAR_CLIPS);
    const checks = await Promise.all(
      entries.map(async ([stateKey, url]) => {
        try {
          const res = await fetch(url, { method: 'HEAD' });
          return [stateKey, url, res.ok];
        } catch {
          return [stateKey, url, false];
        }
      })
    );

    this.missingAssets = checks
      .filter(([, , ok]) => !ok)
      .map(([, url]) => url);

    const available = checks.filter(([, , ok]) => ok);
    if (available.length > 0 && !reduced) {
      this.mode = 'video';
      for (const [stateKey, url] of available) {
        const video = document.createElement('video');
        video.src = url;
        video.muted = true;
        video.playsInline = true;
        video.preload = 'auto';
        video.loop = stateKey === CHAR_STATES.IDLE ||
          stateKey === CHAR_STATES.LOOK_LEFT ||
          stateKey === CHAR_STATES.LOOK_RIGHT ||
          stateKey === CHAR_STATES.LOOK_UP;
        this.videos[stateKey] = video;
      }
      this.setState(CHAR_STATES.WALK_IN);
    } else {
      this.mode = 'static-fallback';
      this.setState(reduced ? CHAR_STATES.IDLE : CHAR_STATES.WALK_IN);
    }

    return {
      mode: this.mode,
      missingAssets: this.missingAssets,
      requiredModel: REQUIRED_CHAR_MODEL,
    };
  }

  setState(nextState, target = null) {
    if (!CHAR_STATES[nextState]) return;
    if (target) {
      this.target.x = Math.max(-1, Math.min(1, target.x || 0));
      this.target.y = Math.max(-1, Math.min(1, target.y || 0));
    }
    if (this.state === nextState) return;

    this.prevState = this.state;
    this.state = nextState;
    this.stateTime = 0;
    this.blend = 0;

    if (this.mode === 'video') {
      const clipKey = nextState === CHAR_STATES.STAND || nextState === CHAR_STATES.RETURN_IDLE
        ? CHAR_STATES.IDLE
        : nextState;
      const nextVid = this.videos[clipKey] || this.videos[CHAR_STATES.IDLE] || null;
      if (nextVid && nextVid !== this.activeVideo) {
        if (this.activeVideo) this.activeVideo.pause();
        this.activeVideo = nextVid;
        if (!nextVid.loop) nextVid.currentTime = 0;
        if (!this.paused) nextVid.play().catch(() => {});
      }
    }
  }

  pause() {
    this.paused = true;
    if (this.activeVideo) this.activeVideo.pause();
  }

  resume() {
    this.paused = false;
    if (this.mode === 'video' && this.activeVideo && !this.reduced) {
      this.activeVideo.play().catch(() => {});
    }
  }

  update(dt, t, pointer) {
    this.stateTime += dt;
    this.blend = Math.min(1, this.blend + dt * 3.2);

    // Automatic state progression for one-shot transitions
    if (this.state === CHAR_STATES.WALK_IN && this.stateTime > 1.35) {
      this.setState(CHAR_STATES.STAND);
    } else if (this.state === CHAR_STATES.STAND && this.stateTime > 0.65) {
      this.setState(CHAR_STATES.IDLE);
    } else if (this.state === CHAR_STATES.RETURN_IDLE && this.stateTime > 0.55) {
      this.setState(CHAR_STATES.IDLE);
    }

    let tLookX = pointer ? pointer.x * 0.25 : 0;
    let tLookY = pointer ? pointer.y * 0.15 : 0;
    let tTurnY = pointer ? pointer.x * 0.04 : 0;
    let tLeanX = pointer ? pointer.x * 0.045 : 0;
    let tScale = 1.0;
    let tOpacity = 1.0;
    let tPresent = 0;

    switch (this.state) {
      case CHAR_STATES.WALK_IN:
        tScale = 0.94 + 0.06 * Math.min(1, this.stateTime / 1.35);
        tOpacity = Math.min(1, this.stateTime / 0.9);
        break;
      case CHAR_STATES.STAND:
        tScale = 1.0;
        tOpacity = 1.0;
        break;
      case CHAR_STATES.LOOK_LEFT:
        tLookX = -0.7;
        tTurnY = -0.085;
        tLeanX = -0.035;
        break;
      case CHAR_STATES.LOOK_RIGHT:
        tLookX = 0.7;
        tTurnY = 0.085;
        tLeanX = 0.035;
        break;
      case CHAR_STATES.LOOK_UP:
        tLookY = 0.65;
        break;
      case CHAR_STATES.PRESENT_LEFT:
        tLookX = -0.85;
        tTurnY = -0.11;
        tLeanX = -0.05;
        tPresent = -1;
        break;
      case CHAR_STATES.PRESENT_RIGHT:
        tLookX = 0.85;
        tTurnY = 0.11;
        tLeanX = 0.05;
        tPresent = 1;
        break;
      case CHAR_STATES.WALK_OUT:
        tOpacity = Math.max(0.25, 1.0 - Math.min(0.75, this.stateTime * 0.9));
        tScale = 0.96;
        break;
      case CHAR_STATES.RETURN_IDLE:
      case CHAR_STATES.IDLE:
      default:
        break;
    }

    const rate = this.reduced ? 20 : 6.5;
    this.pose.lookX = damp(this.pose.lookX, tLookX, rate, dt);
    this.pose.lookY = damp(this.pose.lookY, tLookY, rate, dt);
    this.pose.turnY = damp(this.pose.turnY, tTurnY, rate, dt);
    this.pose.leanX = damp(this.pose.leanX, tLeanX, rate, dt);
    this.pose.scaleMul = damp(this.pose.scaleMul, tScale, rate, dt);
    this.pose.opacityMul = damp(this.pose.opacityMul, tOpacity, rate, dt);
    this.pose.presentSide = damp(this.pose.presentSide, tPresent, rate, dt);

    // Subtle natural breathing & weight shift when not reduced-motion
    const breathe = this.reduced ? 1 : 1 + Math.sin(t * 1.35) * 0.0045;
    const weightShift = this.reduced ? 0 : Math.sin(t * 0.55) * 0.012;

    return {
      state: this.state,
      mode: this.mode,
      breathe,
      offsetX: this.pose.leanX + weightShift,
      offsetY: this.pose.lookY * 0.025,
      rotX: this.pose.lookY * 0.035,
      rotY: this.pose.turnY,
      scaleMul: this.pose.scaleMul,
      opacityMul: this.pose.opacityMul,
      presentSide: this.pose.presentSide,
    };
  }

  getActiveVideoFrame() {
    if (this.mode !== 'video' || !this.activeVideo) return null;
    if (this.activeVideo.readyState >= 2) return this.activeVideo;
    return null;
  }
}
