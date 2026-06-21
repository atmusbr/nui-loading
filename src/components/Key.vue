<script setup>
import { computed } from "vue";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import { tooltip as vTooltip } from "@directives/tooltip";

const settings = useSettingsStore();
const props = defineProps({
  identifier: {},
  colSpan: { default: 2 },
  top: { type: Boolean },
  bottomEnter: { type: Boolean },
  enter: { type: Boolean },
  transparent: { type: Boolean },
  small: { type: Boolean },
  xsmall: { type: Boolean },
});

const wrapper = computed(() => ({
  "after:absolute after:right-0.5 after:top-full after:w-[calc(66.666667%-0.25rem)] after:h-1 after:-mt-0.5":
    props.enter,
  "after:bg-from/40": props.enter && "light" !== theme.loading?.mode,
  "after:bg-white/10": props.enter && "light" === theme.loading?.mode,
  "mb-2": props.top,
  "col-span-1": props.colSpan == 1,
  "col-span-2": props.colSpan == 2,
  "col-span-3": props.colSpan == 3,
  "col-span-4": props.colSpan == 4,
  "col-span-6": props.colSpan == 6,
  "col-[span_16_/_span_16]": props.colSpan == 16,
}));
</script>

<template>
  <div
    v-tooltip="(identifier && settings.shortcuts[identifier]) || ''"
    :class="['relative p-0.5 h-16', wrapper]"
  >
    <div
      :class="[
        'relative overflow-hidden rounded-lg w-full h-full flex items-center justify-center',
        {
          'rounded-t-none': bottomEnter,
          'rounded-br-none': enter,
          'bg-from/40': !transparent && 'light' != theme.loading?.mode,
          'bg-white/10': !transparent && 'light' == theme.loading?.mode,
          'text-sm leading-4': small && !xsmall,
          'text-xs leading-3': xsmall && !small,
          'ring-1 after:absolute after:top-0 after:left-0 after:size-full':
            identifier && settings.shortcuts[identifier],
          'ring-main after:bg-main/20 transition-colors hover:bg-main hover:text-mainText':
            identifier && settings.shortcuts[identifier] && !theme.grayscale,
          'ring-white after:bg-white/20 transition-colors hover:bg-white hover:text-from':
            identifier && settings.shortcuts[identifier] && theme.grayscale,
        },
      ]"
    >
      <span class="relative z-10"><slot /></span>
    </div>
  </div>
</template>
