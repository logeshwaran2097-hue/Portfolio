// Centralized 11-State Homepage Opening Sequence & Character Motion Controller.
//
// States:
//   WELCOME -> SILHOUETTE_REVEAL -> CHARACTER_TRANSFORMATION -> WALK_IN ->
//   STOP_WALKING -> SUIT_ADJUSTMENT -> FINAL_POSE -> ENERGY_TRANSFORMATION ->
//   NAME_REVEAL -> HOMEPAGE_REVEAL -> IDLE
//
// Probes public/assets/character/ for transparent RGBA WebM animation clips
// (and optional character.glb). When unavailable, reports exact missing asset
// paths and falls back cleanly to the static packed full-body cutout without
// faking skeletal limb walking.

export const INTRO_STATES = {
  WELCOME: 'WELCOME',
  SILHOUETTE_REVEAL: 'SILHOUETTE_REVEAL',
  CHARACTER_TRANSFORMATION: 'CHARACTER_TRANSFORMATION',
  WALK_IN: 'WALK_IN',
  STOP_WALKING: 'STOP_WALKING',
  SUIT_ADJUSTMENT: 'SUIT_ADJUSTMENT',
  FINAL_POSE: 'FINAL_POSE',
  ENERGY_TRANSFORMATION: 'ENERGY_TRANSFORMATION',
  NAME_REVEAL: 'NAME_REVEAL',
  HOMEPAGE_REVEAL: 'HOMEPAGE_REVEAL',
  IDLE: 'IDLE',
};

export const REQUIRED_CHARACTER_ASSETS = {
  reference: 'public/assets/character/character-reference.webp',
  walkForward: 'public/assets/character/character-walk-forward.webm',
  walkStop: 'public/assets/character/character-walk-stop.webm',
  standingIdle: 'public/assets/character/character-standing-idle.webm',
  model3d: 'public/assets/character/character.glb',
};

export class HeroIntroController {
  constructor(fallbackPackedSrc) {
    this.fallbackSrc = fallbackPackedSrc;
    this.fallbackImg = new Image();
    this.fallbackImg.crossOrigin = 'anonymous';

    this.state = INTRO_STATES.WELCOME;
    this.mode = 'static-fallback';
    this.videos = {};
    this.activeVideo = null;
    this.missingAssets = [];

    this.ready = false;
    this.dirty = false;
    this.directAlpha = false;
    this.el = this.fallbackImg;
    this.w = 864;
    this.h = 1152;
    this.paused = false;
    this.reduced = false;
  }

  async whenReady(reduced = false) {
    this.reduced = reduced;

    const fallbackPromise = new Promise((resolve) => {
      this.fallbackImg.onload = () => {
        this.w = Math.floor(this.fallbackImg.naturalWidth / 2) || 864;
        this.h = this.fallbackImg.naturalHeight || 1152;
        this.ready = true;
        this.dirty = true;
        resolve();
      };
      this.fallbackImg.onerror = () => resolve();
      this.fallbackImg.src = this.fallbackSrc;
    });

    const entries = Object.entries(REQUIRED_CHARACTER_ASSETS);
    const checks = await Promise.all(
      entries.map(async ([key, url]) => {
        try {
          const res = await fetch(url, { method: 'HEAD' });
          return [key, url, res.ok];
        } catch {
          return [key, url, false];
        }
      })
    );

    this.missingAssets = checks
      .filter(([, , ok]) => !ok)
      .map(([, url]) => url);

    const availableVideos = checks.filter(([key, , ok]) =>
      ok && key !== 'reference' && key !== 'model3d');

    if (availableVideos.length > 0 && !reduced) {
      this.mode = 'video';
      for (const [key, url] of availableVideos) {
        const video = document.createElement('video');
        video.src = url;
        video.muted = true;
        video.playsInline = true;
        video.preload = 'auto';
      video.loop = key === 'standingIdle';
        video.addEventListener('error', () => {
          if (this.activeVideo === video) this._useFallback();
        });
        this.videos[key] = video;
      }
    } else {
      this.mode = 'static-fallback';
    }

    await fallbackPromise;
    return {
      mode: this.mode,
      missingAssets: this.missingAssets,
    };
  }

  _useFallback() {
    this.directAlpha = false;
    this.el = this.fallbackImg;
    this.w = Math.floor(this.fallbackImg.naturalWidth / 2) || 864;
    this.h = this.fallbackImg.naturalHeight || 1152;
    this.dirty = true;
  }

  _clipKeyForState(state) {
    switch (state) {
      case INTRO_STATES.WALK_IN:
        return 'walkForward';
      case INTRO_STATES.STOP_WALKING:
      case INTRO_STATES.SUIT_ADJUSTMENT:
      case INTRO_STATES.FINAL_POSE:
        return 'walkStop';
      case INTRO_STATES.ENERGY_TRANSFORMATION:
      case INTRO_STATES.NAME_REVEAL:
      case INTRO_STATES.HOMEPAGE_REVEAL:
      case INTRO_STATES.IDLE:
      default:
        return 'standingIdle';
    }
  }

  setState(nextState) {
    if (!INTRO_STATES[nextState] || this.state === nextState) return;
    this.state = nextState;

    if (this.mode !== 'video' || this.reduced) {
      this._useFallback();
      return;
    }

    if (
      nextState === INTRO_STATES.WELCOME ||
      nextState === INTRO_STATES.SILHOUETTE_REVEAL
    ) {
      return;
    }

    const key = this._clipKeyForState(nextState);
    const vid = this.videos[key] || this.videos.standingIdle || null;
    if (!vid) {
      this._useFallback();
      return;
    }

    if (vid !== this.activeVideo) {
      if (this.activeVideo) this.activeVideo.pause();
      this.activeVideo = vid;
      if (!vid.loop) vid.currentTime = 0;
      if (!this.paused) vid.play().catch(() => this._useFallback());
    }
  }

  poll() {
    if (!this.ready) return false;

    if (
      this.mode === 'video' &&
      !this.reduced &&
      this.activeVideo &&
      this.activeVideo.readyState >= 2 &&
      !this.activeVideo.paused
    ) {
      this.directAlpha = true;
      this.el = this.activeVideo;
      this.w = this.activeVideo.videoWidth || 864;
      this.h = this.activeVideo.videoHeight || 1152;
      return true;
    }

    if (!this.dirty) return false;
    this.dirty = false;
    return true;
  }

  box() {
    if (this.directAlpha) return [0.18, 0.04, 0.82, 0.98];
    return [0.309, 0.0608, 0.6944, 0.9618];
  }

  seamFade() {
    return 1;
  }

  play() {
    this.paused = false;
    if (this.mode === 'video' && this.activeVideo && !this.reduced) {
      return this.activeVideo.play().then(() => true).catch(() => false);
    }
    return Promise.resolve(true);
  }

  pause() {
    this.paused = true;
    if (this.activeVideo) this.activeVideo.pause();
  }
}
