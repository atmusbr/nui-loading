<script setup>
import { ref } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import Audio from "@components/Audio.vue";
import Shortcuts from "@components/Shortcuts.vue";
import Socials from "@components/socials/index.vue";
import Spinner from "@icons/Spinner.vue";
import Music from "@icons/Music.vue";
import Keyboard from "@icons/Keyboard.vue";
import ContentRating from "./ContentRating.vue";

const settings = useSettingsStore();
const showAudio = ref(false);
const showShortcuts = ref(false);

const setAudio = (value) => {
  showAudio.value = value;
};
const setShortcuts = (value) => {
  showShortcuts.value = value;
};
const toggleAudio = () => {
  setShortcuts(false);
  setAudio(!showAudio.value);
};
const toggleShortcuts = () => {
  setAudio(false);
  setShortcuts(!showShortcuts.value);
};
</script>

<template>
  <div class="relative flex flex-col justify-between size-full p-16">
    <ContentRating class="version-two-rating" />
    <div v-if="settings.socials.length > 0" class="flex items-center gap-2">
      <Socials
        v-for="(social, index) in settings.socials"
        :type="social.type"
        :url="social.url"
        :key="index"
      />
    </div>
    <div class="mt-auto space-y-4">
      <div class="flex items-stretch gap-4 relative">
        <Transition name="fade-down">
          <div v-show="showAudio" class="absolute bottom-full mb-4">
            <Audio v-if="settings.hasMusic" />
          </div>
        </Transition>
        <Transition name="fade-down">
          <div v-if="showShortcuts" class="absolute bottom-full left-0 mb-4">
            <Shortcuts />
          </div>
        </Transition>
        <button
          v-if="settings.hasMusic"
          @click="toggleAudio"
          :class="[
            'backdrop-blur-[0.5rem] rounded-lg py-2 px-3 flex items-center gap-2 transition-colors',
            [
              theme.grayscale
                ? 'hover:bg-white hover:text-from'
                : 'hover:bg-main hover:text-mainText',
              showAudio
                ? theme.grayscale
                  ? 'bg-white text-from'
                  : 'bg-main text-mainText'
                : 'light' == theme.loading?.mode
                  ? 'bg-white/10'
                  : 'bg-from/40',
            ],
          ]"
        >
          <Music class="w-5 h-5 min-w-5" />
        </button>
        <button
          v-if="settings.hasShortcuts"
          @click="toggleShortcuts"
          :class="[
            'backdrop-blur-[0.5rem] rounded-lg py-2 px-4 flex items-center gap-2 transition-colors',
            [
              theme.grayscale
                ? 'hover:bg-white hover:text-from'
                : 'hover:bg-main hover:text-mainText',
              showShortcuts
                ? theme.grayscale
                  ? 'bg-white text-from'
                  : 'bg-main text-mainText'
                : 'light' == theme.loading?.mode
                  ? 'bg-white/10'
                  : 'bg-from/40',
            ],
          ]"
        >
          <Keyboard class="w-5 h-5 min-w-5" />
          <p>Atalhos</p>
        </button>
      </div>
      <div v-if="theme.loading?.progress" class="flex items-stretch gap-4">
        <div
          :class="[
            'backdrop-blur-[0.5rem] rounded-lg py-2 px-4 flex items-center gap-2',
            'light' == theme.loading?.mode ? 'bg-white/10' : 'bg-from/40',
          ]"
        >
          <p>Carregando</p>
          <Spinner class="w-4 h-4" />
        </div>
        <div
          :class="[
            'backdrop-blur-[0.5rem] rounded-lg py-2 px-4 flex items-center gap-4 w-96',
            'light' == theme.loading?.mode ? 'bg-white/10' : 'bg-from/40',
          ]"
        >
          <div class="flex-1 bg-white/15 rounded-full h-1.5">
            <div
              class="progress-fill h-full bg-white rounded-full"
              :class="{
                'progress-active':
                  settings.progress > 0 && settings.progress < 100,
              }"
              :style="{ width: settings.progress + '%' }"
            ></div>
          </div>
          <p>{{ Math.floor(settings.progress) }}%</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.version-two-rating :deep(.showcase-rating) {
  left: auto;
  right: var(--loading-edge);
  bottom: var(--loading-edge);
}
</style>
