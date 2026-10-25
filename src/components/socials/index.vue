<script setup>
import { computed } from "vue";
import { theme } from "@stores/theme";
import Version1 from "@components/socials/Version1.vue";
import Version2 from "@components/socials/Version2.vue";
import Discord from "@icons/Discord.vue";
import Facebook from "@icons/Facebook.vue";
import Instagram from "@icons/Instagram.vue";
import Tiktok from "@icons/Tiktok.vue";
import X from "@icons/X.vue";
import Youtube from "@icons/Youtube.vue";

const props = defineProps({ type: {}, url: {} });
const socialType = computed(() => String(props.type ?? "").trim().toLowerCase().replace(/^https?:\/\//, "").split(".")[0]);

const component = computed(() => {
  switch (theme.value.loading?.model) {
    case 1:
    default:
      return Version1;
    case 2:
    case 3:
    case 4:
    case 5:
      return Version2;
  }
});

const data = computed(() => {
  switch (socialType.value) {
    case "discord":
      return { up: "Entre em nosso", down: "Discord", icon: Discord };
    case "facebook":
      return { up: "Curta nossa página no", down: "Facebook", icon: Facebook };
    case "instagram":
      return { up: "Siga-nos no", down: "Instagram", icon: Instagram };
    case "tiktok":
      return { up: "Siga-nos no", down: "Tiktok", icon: Tiktok };
    case "x":
    case "twitter":
      return { up: "Siga-nos no", down: "X", icon: X };
    case "youtube":
      return { up: "Inscreva-se no", down: "Youtube", icon: Youtube };
    case "yt":
      return { up: "Inscreva-se no", down: "Youtube", icon: Youtube };
    default:
      return null;
  }
});
</script>

<template>
  <component
    v-if="data"
    :is="component"
    :icon="data.icon"
    :url="url"
    :up="data.up"
    :down="data.down"
  />
</template>
