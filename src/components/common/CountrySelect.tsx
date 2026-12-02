import { Select, type SelectProps } from "antd";
import { COUNTRY_OPTIONS } from "../../utils/countries";

type CountrySelectProps = Omit<SelectProps<string>, "options" | "showSearch">;
type Option = { label?: unknown };

/** 0 = name starts with the search, 1 = a word starts with it, 2 = contains it. */
const rank = (label: unknown, search: string) => {
  const name = String(label ?? "").toLowerCase();
  if (name.startsWith(search)) return 0;
  if (name.split(/[\s(,-]+/).some((w) => w.startsWith(search))) return 1;
  return 2;
};

/** Best matches first, so "india" lists India before "British Indian Ocean Territory". */
const filterSort = (a: Option, b: Option, info?: { searchValue?: string }) => {
  const q = (info?.searchValue ?? "").trim().toLowerCase();
  const diff = q ? rank(a.label, q) - rank(b.label, q) : 0;
  return diff || String(a.label ?? "").localeCompare(String(b.label ?? ""));
};

/** Searchable country list (from country-list). The value is the country name, as stored by the backend. */
const CountrySelect = (props: CountrySelectProps) => (
  <Select<string>
    showSearch={{ optionFilterProp: "label", filterSort }}
    placeholder="Select country"
    options={COUNTRY_OPTIONS}
    autoComplete="country-name"
    {...props}
  />
);

export default CountrySelect;
