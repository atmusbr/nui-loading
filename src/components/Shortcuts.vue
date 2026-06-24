<script setup>
import { theme } from "@stores/theme";
import Key from "@components/Key.vue";
import ArrowUp from "@icons/ArrowUp.vue";
import ArrowDown from "@icons/ArrowDown.vue";
import ArrowLeft from "@icons/ArrowLeft.vue";
import ArrowRight from "@icons/ArrowRight.vue";
import Windows from "@icons/Windows.vue";
</script>

<template>
  <div
    :class="[
      'flex items-stretch p-4 rounded-lg backdrop-blur-[0.5rem] w-[70rem]',
      'light' == theme.loading?.mode ? 'bg-white/10' : 'bg-from/40',
    ]"
  >
    <div
      class="flex-1 grid grid-cols-[repeat(36,_minmax(0,_1fr))] auto-rows-min"
    >
      <Key top identifier="ESC">Esc</Key>
      <Key top transparent />
      <Key top identifier="F1">F1</Key>
      <Key top identifier="F2">F2</Key>
      <Key top identifier="F3">F3</Key>
      <Key top identifier="F4">F4</Key>
      <Key top transparent :col-span="1" />
      <Key top identifier="F5">F5</Key>
      <Key top identifier="F6">F6</Key>
      <Key top identifier="F7">F7</Key>
      <Key top identifier="F8">F8</Key>
      <Key top transparent :col-span="1" />
      <Key top identifier="F9">F9</Key>
      <Key top identifier="F10">F10</Key>
      <Key top identifier="F11">F11</Key>
      <Key top identifier="F12">F12</Key>
      <Key top identifier="PRINTSCREEN" xsmall>Print<br />Screen</Key>
      <Key top identifier="SCROLLLOCK" small>Scroll<br />Lock</Key>
      <Key top identifier="PAUSEBREAK" small>Pause<br />Break</Key>
      <Key identifier='"'>"</Key>
      <Key identifier="1">1</Key>
      <Key identifier="2">2</Key>
      <Key identifier="3">3</Key>
      <Key identifier="4">4</Key>
      <Key identifier="5">5</Key>
      <Key identifier="6">6</Key>
      <Key identifier="7">7</Key>
      <Key identifier="8">8</Key>
      <Key identifier="9">9</Key>
      <Key identifier="0">0</Key>
      <Key identifier="-">-</Key>
      <Key identifier="=">=</Key>
      <Key :col-span="4" identifier="BACKSPACE">Backspace</Key>
      <Key identifier="INSERT" small>Insert</Key>
      <Key identifier="HOME" small>Home</Key>
      <Key identifier="PAGEUP" small>PgUp</Key>
      <Key :col-span="3" identifier="TAB">Tab</Key>
      <Key identifier="Q">Q</Key>
      <Key identifier="W">W</Key>
      <Key identifier="E">E</Key>
      <Key identifier="R">R</Key>
      <Key identifier="T">T</Key>
      <Key identifier="Y">Y</Key>
      <Key identifier="U">U</Key>
      <Key identifier="I">I</Key>
      <Key identifier="O">O</Key>
      <Key identifier="P">P</Key>
      <Key identifier="´">´</Key>
      <Key identifier="[">[</Key>
      <Key :col-span="3" enter>Enter</Key>
      <Key identifier="DELETE" small>Del</Key>
      <Key identifier="END" small>End</Key>
      <Key identifier="PAGEDOWN" small>PgDn</Key>
      <Key :col-span="4" identifier="CAPSLOCK">Caps Lock</Key>
      <Key identifier="A">A</Key>
      <Key identifier="S">S</Key>
      <Key identifier="D">D</Key>
      <Key identifier="F">F</Key>
      <Key identifier="G">G</Key>
      <Key identifier="H">H</Key>
      <Key identifier="J">J</Key>
      <Key identifier="K">K</Key>
      <Key identifier="L">L</Key>
      <Key identifier="Ç">Ç</Key>
      <Key identifier="~">~</Key>
      <Key identifier="]">]</Key>
      <Key bottom-enter />
      <Key :col-span="6" transparent />
      <Key :col-span="3" identifier="LSHIFT">Shift</Key>
      <Key identifier="\">\</Key>
      <Key identifier="Z">Z</Key>
      <Key identifier="X">X</Key>
      <Key identifier="C">C</Key>
      <Key identifier="V">V</Key>
      <Key identifier="B">B</Key>
      <Key identifier="N">N</Key>
      <Key identifier="M">M</Key>
      <Key identifier=",">,</Key>
      <Key identifier=".">.</Key>
      <Key identifier=";">;</Key>
      <Key identifier="/">/</Key>
      <Key :col-span="3" identifier="RSHIFT">Shift</Key>
      <Key transparent />
      <Key identifier="UP"><ArrowUp class="w-4 h-4" /></Key>
      <Key transparent />
      <Key :col-span="3" identifier="LCTRL">Ctrl</Key>
      <Key><Windows class="w-4 h-4" /></Key>
      <Key identifier="LALT">Alt</Key>
      <Key :col-span="16" identifier="SPACEBAR">Spacebar</Key>
      <Key identifier="RALT">Alt</Key>
      <Key>Fn</Key>
      <Key :col-span="3" identifier="RCTRL">Ctrl</Key>
      <Key identifier="LEFT"><ArrowLeft class="w-4 h-4" /></Key>
      <Key identifier="DOWN"><ArrowDown class="w-4 h-4" /></Key>
      <Key identifier="RIGHT"><ArrowRight class="w-4 h-4" /></Key>
    </div>
  </div>
</template>
