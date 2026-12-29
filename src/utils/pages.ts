import rCompanies from "../data/companies.json";
import rHosts from "../data/hosts.json";
import rPeople from "../data/people.json";
import rSoftware from "../data/software.json";
import type { Company } from "../types/companies";
import type { Host, Parent } from "../types/hosts";
import type { Person } from "../types/people";
import type { Software } from "../types/software";

export interface PageLink {
  title: string;
  href: string;
}

export interface PageGroup {
  title: string;
  items: PageLink[];
}

export type PageEntry = PageLink | PageGroup;

export interface PageSection {
  title: string;
  href: string;
  items: PageEntry[];
}

export function isPageGroup(entry: PageEntry): entry is PageGroup {
  return "items" in entry;
}

export const topPages: PageLink[] = [
  { title: "Home", href: "/" },
  { title: "History", href: "/history" },
];

export function getPageSections(): PageSection[] {
  const hosts = rHosts as unknown as (Host | Parent)[];
  const software = rSoftware as unknown as Software[];
  const companies = rCompanies as unknown as Company[];
  const people = rPeople as unknown as Person[];

  const hostEntries: PageEntry[] = hosts.map((entry) => {
    if ("hosts" in entry) {
      return {
        title: entry.name,
        items: entry.hosts.map((child) => ({
          title: `${entry.name} ${child.name}`,
          href: `/hosts/${entry.slug}/${child.slug}`,
        })),
      };
    }

    return {
      title: entry.name,
      href: `/hosts/${entry.slug}`,
    };
  });

  return [
    {
      title: "Hosts",
      href: "/hosts",
      items: hostEntries,
    },
    {
      title: "Software",
      href: "/software",
      items: software.map((item) => ({
        title: item.name,
        href: `/software/${item.slug}`,
      })),
    },
    {
      title: "Companies",
      href: "/companies",
      items: companies.map((item) => ({
        title: item.name,
        href: `/companies/${item.slug}`,
      })),
    },
    {
      title: "People",
      href: "/people",
      items: people.map((item) => ({
        title: item.name,
        href: `/people/${item.slug}`,
      })),
    },
  ];
}
