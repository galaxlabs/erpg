import { create } from "zustand";
import { fetchApi, postApi } from "@/lib/api";
import type { ModuleInfo, ModuleDetail, FeatureInfo, SettingDef, OnboardingStep } from "@/types";

interface ModuleStore {
  modules: Record<string, ModuleInfo>;
  detail: ModuleDetail | null;
  features: Record<string, Record<string, FeatureInfo>>;
  loading: boolean;
  error: string | null;
  load: () => Promise<void>;
  loadDetail: (name: string) => Promise<void>;
  toggle: (name: string, install: boolean) => Promise<void>;
  getFeatures: (module?: string) => Promise<void>;
}

export const useModuleStore = create<ModuleStore>((set, get) => ({
  modules: {},
  detail: null,
  features: {},
  loading: false,
  error: null,
  load: async () => {
    set({ loading: true, error: null });
    try {
      const res = await fetchApi<{ message: { modules: Record<string, ModuleInfo> } }>(
        "erpgalaxy.api.modules.get_modules"
      );
      set({ modules: res.message.modules ?? {}, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },
  loadDetail: async (name: string) => {
    try {
      const res = await fetchApi<{ message: ModuleDetail }>(
        "erpgalaxy.api.modules.get_module_detail",
        { module: name }
      );
      set({ detail: res.message });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },
  toggle: async (name: string, install: boolean) => {
    const endpoint = install
      ? "erpgalaxy.api.modules.install_module"
      : "erpgalaxy.api.modules.uninstall_module";
    try {
      await postApi(endpoint, { module: name });
      await get().load();
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },
  getFeatures: async (module?: string) => {
    try {
      const res = await fetchApi<{ message: { features: Record<string, Record<string, FeatureInfo>> } }>(
        "erpgalaxy.api.modules.get_features",
        module ? { module } : undefined
      );
      set({ features: res.message.features ?? {} });
    } catch (e) {
      console.error(e);
    }
  },
}));
