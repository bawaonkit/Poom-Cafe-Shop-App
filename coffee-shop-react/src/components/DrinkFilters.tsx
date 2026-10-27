type DrinkFiltersProps = {
  query: string;
  onQueryChange: (value: string) => void;
};

export function DrinkFilters({ query, onQueryChange }: DrinkFiltersProps) {
  return (
    <div className="filters">
      <label>
        ค้นหาเมนู
        <input
          value={query}
          placeholder="เช่น latte, ชา, กาแฟ"
          onChange={event => onQueryChange(event.target.value)}
        />
      </label>
      <button type="button" onClick={() => onQueryChange('')} disabled={query === ''}>
        ล้างคำค้น
      </button>
    </div>
  );
}
