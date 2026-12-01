import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAbout, updateAbout } from "@/app/services/about.service";

export type AboutData = {
  id?: number;
  poster?: string | null;
  logo?: string | null;
  education?: string | null;
  activity?: string | null;
  books?: string | null;
};

export type AboutUpdatePayload = {
  poster?: string | File | null;
  logo?: string | File | null;
  education?: string | null;
  activity?: string | null;
  books?: string | null;
};

export const useAbout = () => {
  return useQuery<AboutData>({
    queryKey: ["about"],
    queryFn: getAbout,
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};

export const useUpdateAbout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AboutUpdatePayload) => updateAbout(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["about"] });
    },
  });
};
