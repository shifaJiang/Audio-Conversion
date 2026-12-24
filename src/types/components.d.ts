import type Waveform from "../components/Waveform.vue";

declare module "vue" {
  export interface GlobalComponents {
    Waveform: typeof Waveform;
  }
}

export {};
