/**
 * AudioService — skeleton para Fase 2.
 * Todos los métodos están implementados pero sin assets reales aún.
 * Cuando se añadan audios en Fase 2, descomentar las líneas marcadas.
 */
let _scene = null;
let _bgmKey = null;
let _bgmSound = null;
let _master = 1.0;
let _music = 0.7;
let _sfx = 1.0;

const clamp = (v) => Math.max(0, Math.min(1, v));

export const audioService = {
  /** Llamar en BootScene o MenuScene antes de usar cualquier otro método. */
  init(scene) {
    _scene = scene;
  },

  setMasterVolume(v) {
    _master = clamp(v);
    if (_bgmSound) _bgmSound.setVolume(_music * _master);
  },
  setMusicVolume(v) {
    _music = clamp(v);
    if (_bgmSound) _bgmSound.setVolume(_music * _master);
  },
  setSfxVolume(v) {
    _sfx = clamp(v);
  },

  /** Aplica un objeto de ajustes { masterVolume, musicVolume, sfxVolume }. */
  applySettings(s) {
    this.setMasterVolume(s.masterVolume ?? 0.8);
    this.setMusicVolume(s.musicVolume ?? 0.7);
    this.setSfxVolume(s.sfxVolume ?? 1.0);
  },

  /** Reproduce música de fondo en loop. Sin-op si ya está sonando la misma pista. */
  playBgm(key) {
    if (!_scene || _bgmKey === key) return;
    this.stopBgm();
    _bgmKey = key;
    // Fase 2: descomentar cuando existan assets de audio
    // _bgmSound = _scene.sound.add(key, { loop: true, volume: _music * _master });
    // _bgmSound.play();
  },

  stopBgm() {
    _bgmSound?.stop();
    _bgmSound = null;
    _bgmKey = null;
  },

  /** Reproduce un efecto de sonido. */
  playSfx(_key) {
    if (!_scene) return;
    // Fase 2: descomentar cuando existan assets de audio
    // _scene.sound.play(_key, { volume: _sfx * _master });
  },
};
