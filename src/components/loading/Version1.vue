<script setup>
import { ref } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import Audio from "@components/Audio.vue";
import Shortcuts from "@components/Shortcuts.vue";
import Progressbar from "@components/Progressbar.vue";
import Socials from "@components/socials/index.vue";
import Keyboard from "@icons/Keyboard.vue";
import ContentRating from "./ContentRating.vue";

const settings = useSettingsStore();
const showShortcuts = ref(false);
</script>

<template>
  <div
    class="version-one"
    :class="[
      'fixed top-0 left-0 size-full flex flex-col justify-end gap-4 p-16',
      theme.loading?.progress ? 'bg-default' : 'bg-default-without-progress',
    ]"
  >
    <ContentRating class="version-one-rating" />
    <div class="flex items-end justify-between gap-4">
      <div>
        <Audio v-if="settings.hasMusic" />
      </div>
      <div
        v-if="
          settings.socials.length > 0 ||
          settings.hasShortcuts
        "
        class="relative flex items-center gap-2"
      >
        <Transition name="fade-down">
          <div v-show="showShortcuts" class="absolute bottom-full right-0 mb-4">
            <Shortcuts />
          </div>
        </Transition>
        <div
          v-if="settings.hasShortcuts"
          @click="showShortcuts = !showShortcuts"
          :class="[
            'rounded-lg p-3 flex items-center gap-4 transition-colors backdrop-blur-[0.5rem] cursor-pointer',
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
          <Keyboard class="w-6 h-6" />
          <div>
            <p
              class="text-[0.625rem] font-light leading-3 opacity-50 tracking-normal"
            >
              Veja nossos
            </p>
            <p class="text-lg font-extrabold leading-5 tracking-normal"
              >Atalhos</p
            >
          </div>
        </div>
        <Socials
          v-for="(social, index) in settings.socials"
          :type="social.type"
          :url="social.url"
          :key="index"
        />
      </div>
    </div>
    <Progressbar v-if="theme.loading?.progress" />
  </div>
</template>

<style scoped>
.version-one {
}
.version-one-rating :deep(.showcase-rating) {
  top: var(--loading-edge);
  right: var(--loading-edge);
  left: auto;
  bottom: auto;
}
</style>
