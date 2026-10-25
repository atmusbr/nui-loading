<script setup>
import LoadingStatus from "@components/LoadingStatus.vue";
import { ref } from "vue";
import ContentRating from "./ContentRating.vue";
import { theme } from "@stores/theme";
import { useSettingsStore } from "@stores/settings";
import Audio from "@components/Audio.vue";
import Shortcuts from "@components/Shortcuts.vue";
import Socials from "@components/socials/index.vue";
import Keyboard from "@icons/Keyboard.vue";
import Music from "@icons/Music.vue";

const settings = useSettingsStore();
const panel = ref("");
const toggle = (name) => (panel.value = panel.value === name ? "" : name);
</script>

<template>
  <section class="showcase-loading loading-shell" :class="{ 'is-light': theme.loading?.mode === 'light', 'without-progress': !theme.loading?.progress }">
    <div class="showcase-header">
      <img v-if="theme.loading?.logo" :src="theme.loading.logo" class="showcase-logo" alt="Logo do servidor" />
      <div class="showcase-socials"><Socials v-for="(social, index) in settings.socials" :key="index" :type="social.type" :url="social.url" /></div>
    </div>
    <ContentRating />

    <div class="showcase-controls">
      <div class="showcase-actions">
        <button v-if="settings.hasMusic" type="button" class="showcase-music" aria-label="Música" :aria-expanded="panel === 'audio'" @click="toggle('audio')"><Music /></button>
        <button v-if="settings.hasShortcuts" type="button" :aria-expanded="panel === 'shortcuts'" @click="toggle('shortcuts')"><Keyboard /> Atalhos</button>
      </div>
      <Transition name="fade-down"><div v-show="panel === 'audio'" class="showcase-panel"><Audio v-if="settings.hasMusic" /></div></Transition>
      <Transition name="fade-down"><div v-if="panel === 'shortcuts'" class="showcase-panel"><Shortcuts /></div></Transition>
      <div v-if="theme.loading?.progress" class="showcase-progress"><div class="showcase-progress-meta"><LoadingStatus /><b>{{ Math.floor(settings.progress) }}<small>%</small></b></div><div class="showcase-progress-track" role="progressbar" aria-label="Carregamento" :aria-valuenow="Math.floor(settings.progress)" aria-valuemin="0" aria-valuemax="100"><div :style="{ width: `${settings.progress}%` }" /></div></div>
    </div>
  </section>
</template>

<style scoped>
.showcase-loading{position:relative;width:100%;height:100%;padding:var(--loading-edge);color:#fff;background:linear-gradient(0deg,rgb(var(--from)/.9),transparent 48%)}
.showcase-header{display:flex;align-items:center;justify-content:flex-end}.showcase-logo{width:9rem;height:4.5rem;object-fit:contain}.showcase-socials{display:flex;gap:.65rem;align-items:center}.showcase-rating{position:absolute;right:var(--loading-edge);bottom:10rem;display:flex;align-items:center;gap:.85rem;min-width:22rem;padding:.85rem 1rem;border-radius:.7rem;background:rgb(var(--from)/.78);box-shadow:0 .75rem 2rem rgb(0 0 0/.2);backdrop-filter:blur(.75rem)}.showcase-rating strong{display:grid;place-items:center;width:2.75rem;height:2.75rem;border-radius:.45rem;background:#111;font-size:1.2rem}.showcase-rating div{display:flex;flex:1;flex-direction:column;gap:.2rem}.showcase-rating b{font-size:.8rem;letter-spacing:.03em}.showcase-rating small{opacity:.68}.showcase-rating i{width:.2rem;height:2.25rem;border-radius:1rem;background:rgb(var(--main))}.showcase-controls{position:absolute;left:var(--loading-edge);right:var(--loading-edge);bottom:var(--loading-edge)}.showcase-actions{display:flex;gap:.65rem;margin-bottom:.85rem}.showcase-actions button{display:flex;align-items:center;gap:.5rem;padding:.65rem 1rem;border:1px solid rgb(255 255 255/.08);border-radius:.55rem;background:rgb(var(--from)/.62);backdrop-filter:blur(.5rem);transition:background .2s}.showcase-actions button:hover{background:rgb(var(--main));color:rgb(var(--mainText))}.showcase-actions svg{width:1.2rem;height:1.2rem}.showcase-panel{position:absolute;left:0;bottom:calc(100% + .75rem);z-index:4}.showcase-progress{margin-top:.4rem}.showcase-progress-meta{display:flex;justify-content:space-between;margin-bottom:.55rem;color:#fff;font-size:.75rem}.showcase-progress-meta b{font-variant-numeric:tabular-nums}.showcase-progress-track{height:.45rem;overflow:hidden;border-radius:1rem;background:rgb(255 255 255/.18)}.showcase-progress-track div{height:100%;border-radius:inherit;background:linear-gradient(90deg,rgb(var(--main)),#fff);box-shadow:0 0 .75rem rgb(var(--main)/.7);transition:width .7s cubic-bezier(.25,.8,.25,1)}.without-progress .showcase-controls{bottom:var(--loading-edge)}
@media(max-width:900px){.showcase-rating{right:1rem;bottom:7rem}.showcase-header{gap:.5rem}.showcase-logo{width:6rem}}
</style>

<style scoped>
.showcase-actions .showcase-music {
  width: 3rem;
  padding: 0;
  justify-content: center;
}
</style>

<style scoped>
.showcase-loading { --showcase-bottom: 10.5rem; }
.showcase-socials { gap: .5rem; padding: 0; background: transparent; }
.showcase-socials :deep(a) { position: relative; width: 3rem; height: 3rem; justify-content: center; padding: .75rem; background: rgb(var(--from) / .4); }
.showcase-socials :deep(a:hover) { background: rgb(var(--main)); }
.showcase-rating { left: var(--loading-edge); right: auto; bottom: 9.25rem; width: 24rem; max-width: 27vw; min-width: 0; gap: .85rem; padding: .65rem .85rem; border: 1px solid rgb(255 255 255 / .09); background: rgb(var(--from) / .75); box-shadow: none; }
.showcase-rating strong { width: 2.75rem; height: 2.75rem; flex-shrink: 0; font-size: 1.3rem; font-weight: 800; background: #101114; border: 1px solid rgb(255 255 255 / .15); }
.showcase-rating b { font-size: .85rem; font-weight: 700; letter-spacing: .035em; }
.showcase-rating small { font-size: .85rem; line-height: 1.5; }
.showcase-actions { position: absolute; right: 0; bottom: calc(100% + 1.75rem); margin: 0; gap: .75rem; }
.showcase-actions button { height: 3rem; padding: .65rem 1.15rem; gap: .65rem; font-size: 1rem; border: 0; background: rgb(var(--from) / .4); }
.is-light .showcase-actions button, .is-light .showcase-socials :deep(a) { background: rgb(255 255 255 / .1); }
.showcase-actions button:hover, .is-light .showcase-actions button:hover, .is-light .showcase-socials :deep(a:hover) { background: rgb(var(--main)); color: rgb(var(--mainText)); }
.showcase-actions button[aria-expanded='true'] { background: rgb(var(--main)); color: rgb(var(--mainText)); }
.showcase-panel { left: auto; right: 0; bottom: calc(100% + 5.5rem); width: max-content; max-width: calc(100vw - 2 * var(--loading-edge)); max-height: 65vh; overflow: auto; }
.showcase-progress { padding-top: 1.2rem; border-top: 1px solid rgb(255 255 255 / .1); }
.showcase-progress-meta { align-items: center; font-size: 1rem; margin-bottom: 1rem; }
.showcase-progress-meta span { opacity: .75; }
.showcase-progress-meta b { font-size: 1.2rem; font-weight: 500; }
.showcase-progress-meta small { margin-left: .2rem; font-size: .8rem; opacity: .6; }
.showcase-progress-track { height: .3rem; background: rgb(255 255 255 / .12); }
.showcase-progress-track div { background: rgb(var(--main)); box-shadow: none; }
.is-grayscale .showcase-progress-track div { background: white; }
button:focus-visible { outline: 2px solid white; outline-offset: 3px; }
.showcase-rating { background: rgb(var(--from) / .4); border-color: transparent; backdrop-filter: blur(.5rem); }
.showcase-rating strong { background: rgb(0 0 0 / .35); border-color: rgb(255 255 255 / .08); }
.is-light .showcase-rating { background: rgb(255 255 255 / .1); }
@media (prefers-reduced-motion: reduce) { }
@media (prefers-reduced-motion: reduce) { }
</style>
