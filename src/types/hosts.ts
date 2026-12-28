import type { Events } from "./events";
import type { Link } from "./links";
import type { ReferenceList } from "./references";

export type HostInfo = { [key: string]: Link };

export interface Host {
  name: string;
  slug: string;
  description?: string;
  info: HostInfo;
  events?: Events;
  bannerUrl?: string;
  references?: ReferenceList;
}

export interface Parent {
  name: string;
  slug: string;
  bannerUrl?: string;
  hosts: Host[];
}
