import type { Dispatch, SetStateAction } from "react";

export type ReelSlide = {
  Id: string | number;
  Link?: string | null;
  embedLink?: string;
  Title?: string | null;
  ImageUrl?: string;
};

export type ReelPlayerOpen = {
  link?: string;
  isOpen: boolean;
  selectedIndex?: number;
};

export type ReelPlayerSetOpen = Dispatch<SetStateAction<ReelPlayerOpen>>;