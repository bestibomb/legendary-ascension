let context: AudioContext | undefined;
export function bindAudio(sound: Phaser.Sound.BaseSoundManager) {
  context = "context" in sound ? (sound.context as AudioContext) : undefined;
}
export const engineAudio = () => context;
