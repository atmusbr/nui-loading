<script setup>
import { ref, watch } from "vue";
import { useMouseInElement, useVModel, useEventListener } from "@vueuse/core";
import { theme } from "@stores/theme";

const props = defineProps({
  min: { default: 0 },
  max: { default: 100 },
  modelValue: {},
  label: { default: "Volume" },
});
const emit = defineEmits(["update:modelValue"]);

const scrubber = ref();
const dragging = ref(false);
const pendingValue = ref(0);

useEventListener("mouseup", () => (dragging.value = false));

const value = useVModel(props, "modelValue", emit);
const { elementX, elementWidth } = useMouseInElement(scrubber);

watch([dragging, elementX], () => {
  if (elementWidth.value <= 0) return;
  const ratio = Math.max(0, Math.min(1, elementX.value / elementWidth.value));
  pendingValue.value = Number(props.min) + ratio * (props.max - props.min);
  if (dragging.value) value.value = pendingValue.value;
});
const adjust = (direction) => {
  const step = (props.max - props.min) / 20;
  value.value = Math.max(
    Number(props.min),
    Math.min(Number(props.max), Number(value.value) + direction * step),
  );
};
</script>

<template>
  <div
    ref="scrubber"
    role="slider"
    tabindex="0"
    :aria-label="label"
    :aria-valuemin="Number(min)"
    :aria-valuemax="Number(max)"
    :aria-valuenow="Number(value)"
    @keydown.right.prevent="adjust(1)"
    @keydown.up.prevent="adjust(1)"
    @keydown.left.prevent="adjust(-1)"
    @keydown.down.prevent="adjust(-1)"
    @keydown.home.prevent="value = Number(min)"
    @keydown.end.prevent="value = Number(max)"
    class="relative h-1.5 rounded-full cursor-pointer select-none bg-white/10"
    @mousedown="dragging = true"
  >
    <div class="relative overflow-hidden h-full w-full rounded-full">
      <div
        :class="[
          'relative h-full w-full rounded-full',
          theme.grayscale ? 'bg-white' : 'bg-main',
        ]"
        :style="{
          transform: `translateX(${(max > min ? (value - min) / (max - min) : 0) * 100 - 100}%)`,
        }"
      ></div>
    </div>
    <div
      :class="[
        'absolute inset-0 hover:opacity-100 opacity-0',
        { '!opacity-100': dragging },
      ]"
    >
      <slot
        :pendingValue="pendingValue"
        :position="`${Math.max(0, Math.min(elementX, elementWidth))}px`"
      />
    </div>
  </div>
</template>

<style scoped>
[role="slider"]:focus-visible {
  outline: 2px solid white;
  outline-offset: 4px;
}
</style>
