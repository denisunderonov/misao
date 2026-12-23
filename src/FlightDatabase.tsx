import { useId, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const entities = [
  { name: "Company", fields: [["id", "INT", "PK"], ["name", "VARCHAR", ""]] },
  { name: "Trip", fields: [["id", "INT", "PK"], ["company", "INT", "FK"], ["plane", "VARCHAR", ""], ["town_from", "VARCHAR", ""], ["town_to", "VARCHAR", ""], ["time_out", "TIMESTAMP", ""], ["time_in", "TIMESTAMP", ""]] },
  { name: "Passenger", fields: [["id", "INT", "PK"], ["name", "VARCHAR", ""]] },
  { name: "Pass_in_trip", fields: [["id", "INT", "PK"], ["trip", "INT", "FK"], ["passenger", "INT", "FK"], ["place", "VARCHAR", ""]] },
] as const;

type TableName = (typeof entities)[number]["name"];

export function FlightDatabase({ tables }: { tables: Record<TableName, string> }) {
  const [selected, setSelected] = useState<TableName | null>(null);
  const panelId = useId();
  return (
    <div className="flight-database">
      <p className="flight-instruction">Выберите таблицу, чтобы посмотреть её строки. На схеме PK обозначает первичный ключ, FK — внешний ключ.</p>
      <div className="flight-board-scroll" role="region" aria-label="Схема базы авиарейсов. При необходимости прокрутите по горизонтали" tabIndex={0}>
        <div className="flight-board">
          <svg className="flight-connectors" viewBox="0 0 760 520" preserveAspectRatio="none" aria-hidden="true">
            <path d="M300 82 H460 M300 382 H460 M610 250 V320" />
            <circle cx="300" cy="82" r="4" /><circle cx="460" cy="82" r="4" />
            <circle cx="300" cy="382" r="4" /><circle cx="460" cy="382" r="4" />
            <circle cx="610" cy="250" r="4" /><circle cx="610" cy="320" r="4" />
          </svg>
          {entities.map((entity) => (
            <button type="button" key={entity.name} className={`flight-entity flight-${entity.name.toLowerCase()}${selected === entity.name ? " is-selected" : ""}`} aria-expanded={selected === entity.name} aria-controls={panelId} onClick={() => setSelected(selected === entity.name ? null : entity.name)}>
              <span className="flight-entity-header">{entity.name}<span aria-hidden="true">{selected === entity.name ? "−" : "+"}</span></span>
              <span className="flight-fields">{entity.fields.map(([field, type, key]) => <span className="flight-field" key={field}><span><span className="flight-key">{key}</span>{field}</span><span>{type}</span></span>)}</span>
            </button>
          ))}
        </div>
      </div>
      <div id={panelId} className="flight-table-panel" aria-live="polite">
        {selected && <div className="prose"><h3>{selected}</h3><ReactMarkdown remarkPlugins={[remarkGfm]}>{tables[selected]}</ReactMarkdown></div>}
      </div>
    </div>
  );
}
