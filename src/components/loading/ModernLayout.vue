<script setup>
import { computed, ref } from "vue";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import Audio from "@components/Audio.vue";
import Shortcuts from "@components/Shortcuts.vue";
import Socials from "@components/socials/index.vue";
import Music from "@icons/Music.vue";
import Keyboard from "@icons/Keyboard.vue";

const settings = useSettingsStore();
const panel = ref("");
const model = computed(() => theme.value.loading?.model ?? 3);
const progress = computed(() => {
  const value = Number(settings.progress);
  return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
});
const hasShortcuts = computed(
  () => Object.keys(settings.shortcuts ?? {}).length > 0,
);
const logoFailed = ref(false);
const logo = computed(() => theme.value.loading?.logo);
const toggle = (name) => {
  panel.value = panel.value === name ? "" : name;
};
</script>

<template>
  <section
    :class="[
      'modern-loading loading-shell',
      `model-${model}`,
      {
        'is-light': theme.loading?.mode === 'light',
        'is-grayscale': theme.grayscale,
        'without-progress': !theme.loading?.progress,
      },
    ]"
    aria-label="Carregamento do servidor"
  >
    <div v-if="model === 4 && logo && !logoFailed" class="loading-intro">
      <img
        :src="logo"
        alt="Logo do servidor"
        class="loading-logo"
        @error="logoFailed = true"
      />
    </div>

    <div class="loading-tools">
      <div
        v-if="settings.socials.length"
        class="loading-socials"
        aria-label="Redes sociais"
      >
        <Socials
          v-for="(social, index) in settings.socials"
          :key="`${social.type}-${index}`"
          :type="social.type"
          :url="social.url"
        />
      </div>
      <div class="loading-actions">
        <button
          v-if="settings.playlist.length && model === 3"
          type="button"
          class="loading-music backdrop-blur-[0.5rem]"
          :aria-expanded="panel === 'audio'"
          aria-controls="modern-audio"
          aria-label="Música"
          @click="toggle('audio')"
        >
          <Music class="size-5 shrink-0" /><span v-if="model !== 3"
            >Música</span
          >
        </button>
        <button
          v-if="hasShortcuts"
          type="button"
          class="backdrop-blur-[0.5rem]"
          :aria-expanded="panel === 'shortcuts'"
          aria-controls="modern-shortcuts"
          @click="toggle('shortcuts')"
        >
          <Keyboard class="size-5" /> Atalhos
        </button>
      </div>
    </div>

    <div
      v-if="settings.playlist.length"
      id="modern-audio"
      v-show="model === 4 || panel === 'audio'"
      class="loading-audio"
    >
      <Audio />
    </div>

    <div v-if="theme.loading?.progress" class="loading-progress">
      <div class="loading-progress-label">
        <div class="loading-progress-copy">
          <span class="loading-progress-title">{{
            progress >= 100 ? "Finalizando conexão" : "Carregando a cidade"
          }}</span>
        </div>
        <strong>{{ Math.floor(progress) }}<small>%</small></strong>
      </div>
      <div
        class="loading-progress-track"
        role="progressbar"
        aria-label="Progresso do carregamento"
        :aria-valuenow="Math.floor(progress)"
        aria-valuemin="0"
        aria-valuemax="100"
        ><div
          class="progress-fill"
          :class="{ 'progress-active': progress > 0 && progress < 100 }"
          :style="{ width: `${progress}%` }"
      /></div>
    </div>

    <Transition name="fade-down">
      <div
        v-if="hasShortcuts && panel === 'shortcuts'"
        id="modern-shortcuts"
        class="loading-shortcuts"
      >
        <Shortcuts />
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.modern-loading {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 4rem;
  color: white;
  background: linear-gradient(0deg, rgb(var(--from) / 0.94), transparent 55%);
}
.loading-intro {
  display: none;
}
.loading-logo {
  width: 12rem;
  height: 7rem;
  object-fit: contain;
  margin: 0 auto;
}
.loading-tools {
  position: absolute;
  inset: auto var(--loading-edge) 9rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
}
.loading-socials,
.loading-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.loading-actions {
  margin-left: auto;
}
.loading-actions button {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.8rem 1rem;
  border-radius: 0.5rem;
  background: rgb(255 255 255 / 0.08);
  font-size: 0.8125rem;
  transition: background-color 0.15s;
}
button:hover,
button[aria-expanded="true"] {
  background: rgb(var(--main));
  color: rgb(var(--mainText));
}
.is-grayscale button:hover,
.is-grayscale button[aria-expanded="true"] {
  background: white;
  color: rgb(var(--from));
}
button:focus-visible {
  outline: 2px solid white;
}
.loading-progress {
  position: absolute;
  inset: auto var(--loading-edge) var(--loading-edge);
}
.loading-progress-label {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.75rem;
}
.loading-progress-label strong {
  font-size: 1.25rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.loading-progress-label small {
  margin-left: 0.25rem;
  font-size: 0.625rem;
  opacity: 0.5;
}
.loading-progress-track {
  height: 0.1875rem;
  margin-top: 1rem;
  background: rgb(255 255 255 / 0.15);
  overflow: hidden;
  border-radius: 1rem;
}
.loading-progress-track > div {
  height: 100%;
  background: rgb(var(--main));
  transition: width 800ms cubic-bezier(0.25, 0.8, 0.25, 1);
}
.is-grayscale .loading-progress-track > div {
  background: white;
}
.loading-progress > p {
  margin-top: 0.875rem;
  font-size: 0.625rem;
  opacity: 0.6;
}
.loading-audio {
  position: absolute;
  bottom: 13rem;
  right: var(--loading-edge);
}
.loading-shortcuts {
  position: absolute;
  bottom: 13rem;
  right: var(--loading-edge);
  max-width: calc(100% - 8rem);
  z-index: 2;
}
.model-3 {
  background: linear-gradient(
    0deg,
    rgb(var(--from) / 0.96) 0%,
    rgb(var(--from) / 0.65) 16%,
    transparent 43%
  );
}
.model-3 .loading-tools {
  bottom: 10rem;
  gap: 1.5rem;
  align-items: flex-end;
}
.model-3 .loading-socials {
  gap: 0.5rem;
}
.model-3 .loading-actions {
  gap: 1rem;
}
.model-3 .loading-actions button {
  padding: 0.5rem 1rem;
  gap: 0.5rem;
  min-height: 0;
  border: 0;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 300;
  line-height: 1.5rem;
  background: rgb(var(--from) / 0.4);
  height: 2.5rem;
  justify-content: center;
}
.model-3 .loading-actions .loading-music {
  width: 2.5rem;
  padding: 0;
  flex: 0 0 2.5rem;
}
.model-3.is-light .loading-actions button {
  background: rgb(255 255 255 / 0.1);
}
.model-3 .loading-actions button:hover,
.model-3 .loading-actions button[aria-expanded="true"] {
  background: rgb(var(--main));
  color: rgb(var(--mainText));
}
.model-3.is-grayscale .loading-actions button:hover,
.model-3.is-grayscale .loading-actions button[aria-expanded="true"] {
  background: white;
  color: rgb(var(--from));
}
.model-3 .loading-progress-label {
  align-items: center;
  font-size: 1rem;
}
.model-3 .loading-progress-title {
  font-size: 1rem;
  font-weight: 300;
}
.model-3 .loading-progress-label strong {
  font-size: 1rem;
  font-weight: 300;
  letter-spacing: 0.025em;
}
.model-3 .loading-progress-label small {
  font-size: inherit;
  margin-left: 0;
  opacity: 1;
}
.model-3 .loading-progress-track {
  margin-top: 1.25rem;
  height: 0.25rem;
  background: rgb(255 255 255 / 0.1);
}
.model-3 .loading-audio,
.model-3 .loading-shortcuts {
  bottom: 14.5rem;
}
.model-3.without-progress .loading-tools {
  bottom: var(--loading-edge);
}
.model-3.without-progress .loading-audio,
.model-3.without-progress .loading-shortcuts {
  bottom: 8.5rem;
}
.model-4 {
  background: linear-gradient(0deg, rgb(var(--from) / 0.92), transparent 45%);
}
.model-4 .loading-intro {
  display: block;
  position: absolute;
  top: var(--loading-edge);
  right: var(--loading-edge);
}
.model-4 .loading-logo {
  width: 8rem;
  height: 5rem;
}
.model-4 .loading-tools {
  bottom: 10rem;
}
.model-4 .loading-socials {
  position: fixed;
  top: var(--loading-edge);
  left: var(--loading-edge);
  max-width: calc(100% - 20rem);
}
.model-4 .loading-actions button {
  padding: 0.5rem 1rem;
  gap: 0.5rem;
  font-size: 1rem;
  font-weight: 300;
  line-height: 1.5rem;
  background: rgb(var(--from) / 0.4);
}
.model-4.is-light .loading-actions button {
  background: rgb(255 255 255 / 0.1);
}
.model-4 .loading-actions button:hover,
.model-4 .loading-actions button[aria-expanded="true"] {
  background: rgb(var(--main));
  color: rgb(var(--mainText));
}
.model-4.is-grayscale .loading-actions button:hover,
.model-4.is-grayscale .loading-actions button[aria-expanded="true"] {
  background: white;
  color: rgb(var(--from));
}
.model-4 .loading-audio {
  left: var(--loading-edge);
  right: auto;
  bottom: 10rem;
}
.model-4 .loading-shortcuts {
  bottom: 14rem;
}
.model-4 .loading-progress-label {
  font-size: 1rem;
  align-items: center;
}
.model-4 .loading-progress-label strong {
  font-size: 1rem;
  font-weight: 300;
}
.model-4 .loading-progress-label small {
  font-size: inherit;
  margin: 0;
  opacity: 1;
}
.model-4 .loading-progress-track {
  margin-top: 1.25rem;
  height: 0.25rem;
}
.model-4.without-progress .loading-audio,
.model-4.without-progress .loading-tools {
  bottom: var(--loading-edge);
}
.model-4.without-progress .loading-shortcuts {
  bottom: 8rem;
}
.is-light {
  background-color: rgb(255 255 255 / 0.06);
}
@media (prefers-reduced-motion: reduce) {
  .loading-progress-track > div {
    transition: none;
  }
}
</style>
