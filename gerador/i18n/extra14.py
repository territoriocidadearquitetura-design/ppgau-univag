# Links das obras pelo DOI ou endereço do Lattes, anais dos eventos e currículo Lattes (03/12/2026). (pt, en, es, fr, it)
X14 = [
("Ver no currículo Lattes ↗", "View in the Lattes CV ↗", "Ver en el currículo Lattes ↗", "Voir dans le CV Lattes ↗", "Vedi nel curriculum Lattes ↗"),
("Ver no currículo Lattes", "View in the Lattes CV", "Ver en el currículo Lattes", "Voir dans le CV Lattes", "Vedi nel curriculum Lattes"),
("Abrir os anais", "Open the proceedings", "Abrir los anales", "Ouvrir les actes", "Apri gli atti"),
("Abrir os anais ↗", "Open the proceedings ↗", "Abrir los anales ↗", "Ouvrir les actes ↗", "Apri gli atti ↗"),
("Acessar ↗", "Open ↗", "Acceder ↗", "Accéder ↗", "Apri ↗"),
("Abrir pelo DOI ↗", "Open via DOI ↗", "Abrir por el DOI ↗", "Ouvrir via le DOI ↗", "Apri tramite DOI ↗"),
]
RX14 = [
  (r"^Desde (\d{4}), ano de entrada no programa\. 2021–2024: Coleta CAPES; desde 2025: OpenAlex pelo ORCID e Currículo Lattes \(([\d/]+)\)\. Cada título abre pelo DOI ou pelo endereço cadastrados no Lattes; quando o Lattes não traz nenhum dos dois, o link leva ao currículo Lattes\.$",
   "Since {1}, the year of joining the program. 2021–2024: CAPES Coleta; since 2025: OpenAlex via ORCID and the Lattes CV ({2}). Each title opens via the DOI or the address registered in the Lattes CV; when the Lattes CV has neither, the link goes to the Lattes CV.",
   "Desde {1}, año de ingreso al programa. 2021–2024: Coleta CAPES; desde 2025: OpenAlex por ORCID y el currículo Lattes ({2}). Cada título se abre por el DOI o la dirección registrados en el Lattes; cuando el Lattes no trae ninguno de los dos, el enlace lleva al currículo Lattes.",
   "Depuis {1}, année d'entrée dans le programme. 2021–2024 : Coleta CAPES ; depuis 2025 : OpenAlex via ORCID et le CV Lattes ({2}). Chaque titre s'ouvre via le DOI ou l'adresse enregistrés dans le Lattes ; si le Lattes n'indique ni l'un ni l'autre, le lien mène au CV Lattes.",
   "Dal {1}, anno di ingresso nel programma. 2021–2024: Coleta CAPES; dal 2025: OpenAlex tramite ORCID e curriculum Lattes ({2}). Ogni titolo si apre tramite il DOI o l'indirizzo registrati nel Lattes; se il Lattes non riporta né l'uno né l'altro, il link porta al curriculum Lattes."),
]
