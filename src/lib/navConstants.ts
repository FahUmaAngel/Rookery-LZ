export interface NavItem {
  label: string;
  path: string;
}

export const COMMAND_NAV_ITEMS: NavItem[] = [
  { label: "Overview", path: "/command" },
  { label: "Bases", path: "/command/bases" },
  { label: "Aircraft", path: "/command/aircraft" },
  { label: "Air Traffic", path: "/command/air-traffic" },
  { label: "Road Base", path: "/command/roadbase" },
  { label: "Cyber", path: "/command/cyber" },
  { label: "Audit Log", path: "/command/audit" },
  { label: "Incidents", path: "/command/incidents" },
];
