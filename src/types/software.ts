import type { Events } from "./events";
import type { Link } from "./links";
import type { ReferenceList } from "./references";

export type LinksList = { [key: string]: Link };

export interface Software {
  name: string;
  slug: string;
  iconUrl?: string;
  bannerUrl?: string;
  description: string;
  versions?: string[];
  links?: LinksList;
  events?: Events;
  references?: ReferenceList;
}
