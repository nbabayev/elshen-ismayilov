import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSettings, updateSettings } from "@/app/services/settings.service";
import type {
  SettingsUpdatePayload,
  SiteSettings,
} from "@/app/types/settings";

interface UseSettingsOptions {
  initialData?: SiteSettings;
}

export const useSettings = (options: UseSettingsOptions = {}) => {
  const { initialData } = options;
  return useQuery<SiteSettings>({
    queryKey: ["settings"],
    queryFn: getSettings,
    initialData,
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: SettingsUpdatePayload) => updateSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });
};
