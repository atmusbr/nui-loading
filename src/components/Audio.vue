<script setup>
import { ref, reactive, computed, watch, onMounted } from "vue";
import { Howl, Howler } from "howler";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import Scrubber from "@components/Scrubber.vue";
import Spinner from "@icons/Spinner.vue";
import Play from "@icons/Play.vue";
import Pause from "@icons/Pause.vue";
import Prev from "@icons/Prev.vue";
import Next from "@icons/Next.vue";
import VolumeHigh from "@icons/VolumeHigh.vue";
import VolumeMuted from "@icons/VolumeMuted.vue";

let timer = null;
const settings = useSettingsStore();
const loading = ref(true);
const state = reactive({ playing: false, track: 0, duration: 0, seek: 0 });
const volume = ref(0.5);

const current = computed(
  () =>
    settings.playlist[state.track] ?? {
      name: "Sem título",
      artist: "Desconhecido",
      file: "",
    },
);

class Player {
  playlist;
  index;
  constructor(playlist) {
    this.playlist = playlist;
    this.index = Math.floor(Math.random() * this.playlist.length);
  }
  play(target) {
    let howl;
    loading.value = true;
    const idx = typeof target === "number" ? target : this.index;
    const track = this.playlist[idx];
    if (track) {
      if (track.howl) {
        loading.value = false;
        howl = track.howl;
        state.duration = Math.round(howl.duration());
      } else {
        howl = track.howl = new Howl({
          src: "./audio/" + track.file,
          autoplay: true,
          html5: true,
          volume: volume.value,
          onplay: () => {
            state.seek = Math.round(howl.seek() || 0);
          },
          onload: () => {
            loading.value = false;
            state.track = idx;
            state.duration = Math.round(howl.duration());
          },
          onend: () => {
            this.skip("next");
          },
        });
      }
      timer = setInterval(() => {
        if (howl.playing()) state.seek = Math.round(howl.seek() || 0);
      }, 1000);
      howl.play();
      this.index = idx;
      state.track = idx;
      state.playing = true;
    }
  }
  pause() {
    const track = this.playlist[this.index];
    if (!track || !track.howl) return;
    track.howl.pause();
    state.playing = false;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }
  skip(direction) {
    let next = 0;
    if (direction === "prev") {
      next = this.index - 1;
      if (next < 0) next = this.playlist.length - 1;
    } else {
      next = this.index + 1;
      if (next >= this.playlist.length) next = 0;
    }
    this.skipTo(next);
  }
  skipTo(idx) {
    state.seek = 0;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    const track = this.playlist[this.index];
    if (track && track.howl) track.howl.stop();
    this.play(idx);
  }
  volume(value) {
    Howler.volume(value);
  }
  seek(value) {
    const track = this.playlist[this.index];
    if (!track || !track.howl) return;
    const howl = track.howl;
    if (howl.playing()) howl.seek(howl.duration() * value);
  }
  formatTime(seconds) {
    const m = Math.floor(seconds / 60) || 0;
    const s = Math.floor(seconds - 60 * m) || 0;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }
}

const player = new Player(settings.playlist);

const toggle = () => {
  state.playing ? player.pause() : player.play();
};

watch(volume, (value) => player.volume(value));

onMounted(() => {
  player.volume(volume.value);
  player.play();
  if (!settings.autoplay) player.pause();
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
      <div class="text-center">
        <h3 class="text-xs text-white/50 truncate">{{ current.artist }}</h3>
        <p class="text-sm font-extrabold">{{ current.name }}</p>
      </div>
      <div class="flex items-center justify-center gap-6">
        <p class="text-xs">{{ player.formatTime(state.seek) }}</p>
        <Prev
          :class="[
            'w-4 h-4 min-w-4 max-h-4',
            settings.playlist.length <= 1
              ? 'opacity-50 pointer-events-none'
              : theme.grayscale
                ? 'cursor-pointer transition-all hover:text-white/50'
                : 'cursor-pointer transition-all hover:text-main',
          ]"
          @click="player.skip('prev')"
        />
        <div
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
        </div>
        <Next
          :class="[
            'w-4 h-4 min-w-4 max-h-4',
            settings.playlist.length <= 1
              ? 'opacity-50 pointer-events-none'
              : theme.grayscale
                ? 'cursor-pointer transition-all hover:text-white/50'
                : 'cursor-pointer transition-all hover:text-main',
          ]"
          @click="player.skip('next')"
        />
        <p class="text-xs">{{ player.formatTime(state.duration) }}</p>
      </div>
      <div class="flex items-center gap-4">
        <component
          :is="volume > 0 ? VolumeHigh : VolumeMuted"
          class="size-4 min-w-4"
        />
        <Scrubber v-model="volume" :max="1" class="w-full" />
      </div>
    </div>
  </div>
</template>
