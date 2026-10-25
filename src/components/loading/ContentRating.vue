<script setup>
import { computed } from "vue";
import { theme } from "@stores/theme";
const rating = computed(() => theme.value.loading?.rating ?? { age: 18, label: "CLASSIFICAÇÃO INDICATIVA", description: "Violência, Drogas, Conteúdo sexual" });
</script>
<template>
<div class="loading-rating-layer" :class="{ 'is-light': theme.loading?.mode === 'light' }">
    <div class="showcase-rating"><strong>{{ rating.age }}</strong><div><b>{{ rating.label }}</b><small>{{ rating.description }}</small></div></div>
</div>
</template>
<style scoped>
.loading-rating-layer { position:absolute; inset:0; pointer-events:none; }
.showcase-rating { position:absolute; left:var(--loading-edge); bottom:var(--rating-bottom,9.25rem); display:flex; align-items:center; width:20rem; gap:.85rem; padding:.65rem .85rem; border-radius:.7rem; background:rgb(var(--from) / .4); backdrop-filter:blur(.5rem); }
.showcase-rating strong { display:grid; place-items:center; width:2.75rem; height:2.75rem; flex-shrink:0; font-size:1.3rem; font-weight:800; border-radius:.45rem; background:rgb(0 0 0 / .35); border:1px solid rgb(255 255 255 / .08); }
.showcase-rating div { display:flex; flex-direction:column; gap:.2rem; }
.showcase-rating b { font-size:.85rem; font-weight:700; letter-spacing:.035em; }
.showcase-rating small { font-size:.85rem; line-height:1.5; opacity:.68; }
.is-light .showcase-rating { background:rgb(255 255 255 / .1); }
</style>
