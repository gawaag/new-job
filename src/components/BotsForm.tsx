"use client";

import { FormEvent, useEffect, useState } from "react";
import { loadSearch, saveSearch } from "@/lib/client-store";

export function BotsForm() {
  const [message, setMessage] = useState("");
  const [defaults, setDefaults] = useState({ what: "", city: "", country: "France", contract: "" });

  useEffect(() => {
    setDefaults(loadSearch());
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const criteria = {
      what: String(form.get("what") || ""),
      city: String(form.get("city") || ""),
      country: String(form.get("country") || ""),
      contract: String(form.get("contract") || ""),
    };
    saveSearch(criteria);
    const blob = new Blob([JSON.stringify(criteria, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "scrape-criteria.json";
    link.click();
    URL.revokeObjectURL(url);
    setMessage(
      "Critères enregistrés dans ce navigateur. Placez scrape-criteria.json dans app/data, puis lancez la recherche sur l'ordinateur du propriétaire.",
    );
  }

  return (
    <form className="card stack" onSubmit={onSubmit}>
      <label>
        Poste ou mots-clés
        <input name="what" required placeholder="contrôleur de gestion" defaultValue={defaults.what} key={`what-${defaults.what}`} />
      </label>
      <label>
        Ville
        <input name="city" placeholder="Paris" defaultValue={defaults.city} key={`city-${defaults.city}`} />
      </label>
      <label>
        Pays
        <input name="country" defaultValue={defaults.country || "France"} key={`country-${defaults.country}`} />
      </label>
      <label>
        Contrat
        <select name="contract" defaultValue={defaults.contract} key={`contract-${defaults.contract}`}>
          <option value="">Tous</option>
          <option value="CDI">CDI</option>
          <option value="CDD">CDD</option>
          <option value="interim">Intérim</option>
          <option value="stage">Stage</option>
          <option value="alternance">Alternance</option>
        </select>
      </label>
      <button className="btn" type="submit">
        Enregistrer les critères
      </button>
      {message ? <p className="muted">{message}</p> : null}
    </form>
  );
}
