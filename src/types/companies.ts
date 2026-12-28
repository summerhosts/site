import type { Events } from "./events";
import type { Link } from "./links";
import type { ReferenceList } from "./references";

export type CompanyInfo = { [key: string]: Link };

export interface Company {
  name: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  bannerUrl?: string;
  info?: CompanyInfo;
  events?: Events;
  references?: ReferenceList;
}
