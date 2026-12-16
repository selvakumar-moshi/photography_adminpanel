import { Select, type SelectProps } from "antd";
import { COUNTRY_OPTIONS, foldForSearch } from "../../utils/countries";

type CountrySelectProps = Omit<SelectProps<string>, "options" | "showSearch">;
type Option = { label?: unknown; search?: string };

/** 0 = a name starts with the search, 1 = a word starts with it, 2 = contains it. */
const rank = (o: Option, q: string) => {
  const names = (o.search ?? String(o.label ?? "")).split(" | ");
  if (names.some((n) => n.startsWith(q))) return 0;
  if (names.some((n) => n.split(/[\s(,'-]+/).some((w) => w.startsWith(q)))) return 1;
  return 2;
};

/** Matches the shown name, the ISO name, the ISO code or a common alternative name ("USA", "Turkey", "Burma"…). */
const filterOption = (input: string, option?: Option) => {
  const q = foldForSearch(input.trim());
  return !q || (option?.search ?? foldForSearch(String(option?.label ?? ""))).includes(q);
};

/** Best matches first, so "india" lists India before "British Indian Ocean Territory". */
const filterSort = (a: Option, b: Option, info?: { searchValue?: string }) => {
  const q = foldForSearch((info?.searchValue ?? "").trim());
  const diff = q ? rank(a, q) - rank(b, q) : 0;
  return diff || String(a.label ?? "").localeCompare(String(b.label ?? ""));
};

/**
 * Searchable list of all 249 ISO 3166-1 countries and territories (country-list), one selection.
 * Shows readable names; the value saved is the ISO country name, as the backend expects and stores.
 */
const CountrySelect = (props: CountrySelectProps) => (
  <Select<string>
    showSearch={{ filterOption, filterSort }}
    placeholder="Select country"
    options={COUNTRY_OPTIONS}
    autoComplete="country-name"
    {...props}
  />
);

export default CountrySelect;
