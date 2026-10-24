<script setup>
import {
  ref,
  reactive,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,
} from "vue";
import { Howl } from "howler";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import Scrubber from "@components/Scrubber.vue";
import Spinner from "@icons/Spinner.vue";
import Play from "@icons/Play.vue";
import Pause from "@icons/Pause.vue";
import Prev from "@icons/Prev.vue";
import Next from "@icons/Next.vue";
import VolumeHigh from "@icons/VolumeHigh.vue";
import VolumeMuted from "@icons/VolumeMuted.vue";

const settings = useSettingsStore();
const volumeKey = "loading:music:volume";
const clampVolume = (value) => Math.max(0, Math.min(1, value));
const readVolume = () => {
  try {
    const saved = localStorage.getItem(volumeKey);
    const value = saved === null ? NaN : Number(saved);
    return Number.isFinite(value) ? clampVolume(value) : 0.5;
  } catch {
    return 0.5;
  }
};
const volume = ref(readVolume());
let previousVolume = volume.value || 0.5;
const loading = ref(true);
const error = ref("");
const state = reactive({ playing: false, track: 0, duration: 0, seek: 0 });
const current = computed(
  () =>
    settings.playlist[state.track] ?? {
      name: "Sem título",
      artist: "Desconhecido",
    },
);
let sound = null;
let generation = 0;
let intendedPlaying = false;
let disposed = false;
let timer = null;
let loadTimeout = null;
const failedTracks = new Set();

const release = () => {
  generation += 1;
  clearTimeout(loadTimeout);
  loadTimeout = null;
  if (sound) {
    sound.unload();
    sound = null;
  }
};
const loadTrack = (index, play = false) => {
  release();
  if (disposed) return;
  const track = settings.playlist[index];
  state.track = index;
  state.playing = false;
  state.seek = 0;
  state.duration = 0;
  intendedPlaying = play;
  error.value = "";
  if (!track) {
    loading.value = false;
    error.value = "Nenhuma música disponível.";
    return;
  }
  loading.value = true;
  const token = generation;
  const isCurrent = () => !disposed && generation === token;
  const failed = () => {
    if (!isCurrent()) return;
    const continuePlaying = intendedPlaying;
    failedTracks.add(index);
    release();
    state.playing = false;
    loading.value = false;
    for (let offset = 1; offset < settings.playlist.length; offset += 1) {
      const next = (index + offset) % settings.playlist.length;
      if (!failedTracks.has(next)) {
        loadTrack(next, continuePlaying);
        return;
      }
    }
    intendedPlaying = false;
    error.value =
      "Não foi possível carregar as músicas. Toque em reproduzir para tentar novamente.";
  };
  loadTimeout = setTimeout(failed, 15000);
  sound = new Howl({
    src: "./audio/" + track.file,
    autoplay: false,
    html5: true,
    volume: volume.value,
    onload: () => {
      if (!isCurrent()) return;
      clearTimeout(loadTimeout);
      loading.value = false;
      state.duration = Math.floor(sound.duration() || 0);
      if (intendedPlaying) sound.play();
    },
    onplay: () => {
      if (!isCurrent()) return;
      if (!intendedPlaying) {
        sound.pause();
        return;
      }
      state.playing = true;
      error.value = "";
      failedTracks.clear();
    },
    onpause: () => {
      if (isCurrent()) state.playing = false;
    },
    onstop: () => {
      if (isCurrent()) {
        state.playing = false;
        state.seek = 0;
      }
    },
    onend: () => {
      if (isCurrent()) player.skip("next");
    },
    onloaderror: failed,
    onplayerror: () => {
      if (!isCurrent()) return;
      intendedPlaying = false;
      state.playing = false;
      error.value = "";
    },
  });
};
const player = {
  skip(direction) {
    if (!settings.playlist.length) return;
    failedTracks.clear();
    const step = direction === "prev" ? -1 : 1;
    loadTrack(
      (state.track + step + settings.playlist.length) %
        settings.playlist.length,
      true,
    );
  },
  formatTime(seconds) {
    const total = Number.isFinite(seconds)
      ? Math.max(0, Math.floor(seconds))
      : 0;
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  },
};
const toggle = () => {
  if (intendedPlaying) {
    intendedPlaying = false;
    sound?.pause();
    return;
  }
  if (!sound) {
    failedTracks.clear();
    loadTrack(state.track, true);
    return;
  }
  intendedPlaying = true;
  if (sound.state() === "loaded") sound.play();
};
const toggleMute = () => {
  if (volume.value > 0) {
    previousVolume = volume.value;
    volume.value = 0;
  } else volume.value = previousVolume || 0.5;
};
watch(volume, (value) => {
  const normalized = clampVolume(Number.isFinite(value) ? value : 0.5);
  if (normalized !== value) {
    volume.value = normalized;
    return;
  }
  if (normalized > 0) previousVolume = normalized;
  sound?.volume(normalized);
  try {
    localStorage.setItem(volumeKey, String(normalized));
  } catch {
    /* Storage can be unavailable in CEF. */
  }
});
onMounted(() => {
  loadTrack(
    Math.floor(Math.random() * settings.playlist.length),
    settings.autoplay,
  );
  timer = setInterval(() => {
    if (sound && state.playing)
      state.seek = Math.floor(Number(sound.seek()) || 0);
  }, 250);
});
onBeforeUnmount(() => {
  disposed = true;
  clearInterval(timer);
  release();
});
</script>
<template>
  <div
    :class="[
      'w-80 rounded-lg py-3 px-4 backdrop-blur-[0.5rem] flex items-center gap-8',
      'light' == theme.loading?.mode ? 'bg-white/10' : 'bg-from/40',
    ]"
  >
    <div v-if="loading" class="w-full h-full flex items-center justify-center">
      <Spinner class="size-6" />
    </div>
    <div v-else class="w-full space-y-2">
      <p v-if="error" role="status" class="text-xs text-white/70 text-center">{{
        error
      }}</p>
      <div class="text-center">
        <h3 class="text-xs text-white/50 truncate">{{ current.artist }}</h3>
        <p class="text-sm font-extrabold">{{ current.name }}</p>
      </div>
      <div class="flex items-center justify-center gap-6">
        <p class="text-xs">{{ player.formatTime(state.seek) }}</p>
        <button
          type="button"
          aria-label="Música anterior"
          :disabled="settings.playlist.length <= 1"
          :class="[
            'w-4 h-4 min-w-4 max-h-4',
            settings.playlist.length <= 1
              ? 'opacity-50 pointer-events-none'
              : theme.grayscale
                ? 'cursor-pointer transition-all hover:text-white/50'
                : 'cursor-pointer transition-all hover:text-main',
          ]"
          @click="player.skip('prev')"
          ><Prev class="size-4"
        /></button>
        <button
          type="button"
          :aria-label="state.playing ? 'Pausar música' : 'Reproduzir música'"
          :class="[
            'cursor-pointer transition-all',
            theme.grayscale ? 'hover:text-white/50' : 'hover:text-main',
          ]"
          @click="toggle"
        >
          <component
            :is="state.playing ? Pause : Play"
            class="size-4 min-w-4 max-h-4"
          />
        </button>
        <button
          type="button"
          aria-label="Próxima música"
          :disabled="settings.playlist.length <= 1"
          :class="[
            'w-4 h-4 min-w-4 max-h-4',
            settings.playlist.length <= 1
              ? 'opacity-50 pointer-events-none'
              : theme.grayscale
                ? 'cursor-pointer transition-all hover:text-white/50'
                : 'cursor-pointer transition-all hover:text-main',
          ]"
          @click="player.skip('next')"
          ><Next class="size-4"
        /></button>
        <p class="text-xs">{{ player.formatTime(state.duration) }}</p>
      </div>
      <div class="flex items-center gap-4">
        <button
          type="button"
          class="flex shrink-0 items-center justify-center"
          :aria-label="volume > 0 ? 'Silenciar música' : 'Restaurar volume'"
          @click="toggleMute"
          ><component
            :is="volume > 0 ? VolumeHigh : VolumeMuted"
            class="size-4 min-w-4"
        /></button>
        <Scrubber
          v-model="volume"
          :max="1"
          label="Volume da música"
          class="w-full"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
button:focus-visible {
  outline: 2px solid white;
  outline-offset: 3px;
}
</style>
