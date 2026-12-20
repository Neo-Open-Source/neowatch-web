export function emptyFilters(): CatalogFilterState {
  return {
    genre: [],
    tag: [],
    country: [],
    ageRating: [],
    format: [],
    status: [],
    yearFrom: "",
    yearTo: "",
  };
}

export function useFilterState(initial?: CatalogFilterState) {
  const filters = ref<CatalogFilterState>(initial ?? emptyFilters());

  const toggle = (param: FilterParam, value: string): void => {
    const values = filters.value[param];
    filters.value[param] = values.includes(value)
      ? values.filter((item) => item !== value)
      : [...values, value];
  };

  const setYear = (from: string, to: string): void => {
    filters.value.yearFrom = from;
    filters.value.yearTo = to;
  };

  const reset = (): void => {
    filters.value = emptyFilters();
  };

  const resetGroup = (param: FilterParam): void => {
    filters.value[param] = [];
  };

  const replace = (next: CatalogFilterState): void => {
    filters.value = next;
  };

  return { filters, toggle, setYear, reset, resetGroup, replace };
}
