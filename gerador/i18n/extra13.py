# Anais do 3º Simpósio Brasileiro Arquitetura, Cidade e Território: destaque da Início (26/11/2026).
X13 = [
("20 artigos completos apresentados de 4 a 6 de novembro de 2026, em Várzea Grande-MT. Baixe o e-book gratuito.",
 "20 full papers presented on 4–6 November 2026 in Várzea Grande-MT. Download the free e-book.",
 "20 artículos completos presentados del 4 al 6 de noviembre de 2026 en Várzea Grande-MT. Descargue el e-book gratuito.",
 "20 articles complets présentés du 4 au 6 novembre 2026 à Várzea Grande-MT. Téléchargez l'e-book gratuit.",
 "20 articoli completi presentati dal 4 al 6 novembre 2026 a Várzea Grande-MT. Scarica l'e-book gratuito."),
("Anais do Simpósio", "Symposium proceedings", "Actas del Simposio", "Actes du Symposium", "Atti del Simposio"),
("Anais do Seminário", "Seminar proceedings", "Actas del Seminario", "Actes du Séminaire", "Atti del Seminario"),
]
# Bancas de dezembro de 2026 (02/12/2026)
X13 += [
("Próximas bancas", "Upcoming committees", "Próximas bancas", "Prochains jurys", "Prossime commissioni"),
("Exame de qualificação", "Qualifying exam", "Examen de calificación", "Examen de qualification", "Esame di qualificazione"),
("para a qualificação", "until the qualifying exam", "para la calificación", "avant la qualification", "all'esame di qualificazione"),
("Qualificação realizada", "Qualifying exam held", "Calificación realizada", "Qualification réalisée", "Qualificazione svolta"),
("Defesa realizada", "Defense held", "Defensa realizada", "Soutenance réalisée", "Discussione svolta"),
("Entrar na sala (Google Meet)", "Join the room (Google Meet)", "Entrar en la sala (Google Meet)", "Rejoindre la salle (Google Meet)", "Entra nella stanza (Google Meet)"),
("sexta-feira, 4 de dezembro de 2026, 13h30 (Cuiabá) · 14h30 (Brasília) · on-line pelo Zoom", "Friday, December 4, 2026, 1:30 pm (Cuiabá) · 2:30 pm (Brasília) · online via Zoom", "viernes, 4 de diciembre de 2026, 13:30 (Cuiabá) · 14:30 (Brasilia) · en línea por Zoom", "vendredi 4 décembre 2026, 13 h 30 (Cuiabá) · 14 h 30 (Brasília) · en ligne sur Zoom", "venerdì 4 dicembre 2026, 13:30 (Cuiabá) · 14:30 (Brasília) · online su Zoom"),
("sexta-feira, 11 de dezembro de 2026, 9h (Cuiabá) · 10h (Brasília) · on-line pelo Zoom", "Friday, December 11, 2026, 9 am (Cuiabá) · 10 am (Brasília) · online via Zoom", "viernes, 11 de diciembre de 2026, 9:00 (Cuiabá) · 10:00 (Brasilia) · en línea por Zoom", "vendredi 11 décembre 2026, 9 h (Cuiabá) · 10 h (Brasília) · en ligne sur Zoom", "venerdì 11 dicembre 2026, 9:00 (Cuiabá) · 10:00 (Brasília) · online su Zoom"),
("segunda-feira, 14 de dezembro de 2026, 13h30 (Cuiabá) · 14h30 (Brasília) · on-line pelo Google Meet", "Monday, December 14, 2026, 1:30 pm (Cuiabá) · 2:30 pm (Brasília) · online via Google Meet", "lunes, 14 de diciembre de 2026, 13:30 (Cuiabá) · 14:30 (Brasilia) · en línea por Google Meet", "lundi 14 décembre 2026, 13 h 30 (Cuiabá) · 14 h 30 (Brasília) · en ligne sur Google Meet", "lunedì 14 dicembre 2026, 13:30 (Cuiabá) · 14:30 (Brasília) · online su Google Meet"),
("terça-feira, 15 de dezembro de 2026, 13h30 (Cuiabá) · 14h30 (Brasília)", "Tuesday, December 15, 2026, 1:30 pm (Cuiabá) · 2:30 pm (Brasília)", "martes, 15 de diciembre de 2026, 13:30 (Cuiabá) · 14:30 (Brasilia)", "mardi 15 décembre 2026, 13 h 30 (Cuiabá) · 14 h 30 (Brasília)", "martedì 15 dicembre 2026, 13:30 (Cuiabá) · 14:30 (Brasília)"),
("quinta-feira, 17 de dezembro de 2026, 13h30 (Cuiabá) · 14h30 (Brasília) · on-line pelo Google Meet", "Thursday, December 17, 2026, 1:30 pm (Cuiabá) · 2:30 pm (Brasília) · online via Google Meet", "jueves, 17 de diciembre de 2026, 13:30 (Cuiabá) · 14:30 (Brasilia) · en línea por Google Meet", "jeudi 17 décembre 2026, 13 h 30 (Cuiabá) · 14 h 30 (Brasília) · en ligne sur Google Meet", "giovedì 17 dicembre 2026, 13:30 (Cuiabá) · 14:30 (Brasília) · online su Google Meet"),
]
RX13 = [
 (r"^(.+) · membro externo$", "{1} · external member", "{1} · miembro externo", "{1} · membre externe", "{1} · membro esterno"),
 (r"^(.+) · membro interno$", "{1} · internal member", "{1} · miembro interno", "{1} · membre interne", "{1} · membro interno"),
 (r"^(.+) · presidente e orientadora$", "{1} · chair and advisor", "{1} · presidenta y directora", "{1} · présidente et directrice", "{1} · presidente e relatrice"),
 (r"^(.+) · orientadora$", "{1} · advisor", "{1} · directora", "{1} · directrice", "{1} · relatrice"),
 (r"^(.+) · coorientadora$", "{1} · co-advisor", "{1} · codirectora", "{1} · codirectrice", "{1} · correlatrice"),
 (r"^próxima em (\d+/\d+)$", "next on {1}", "próxima el {1}", "prochaine le {1}", "prossima il {1}"),
 (r"^Defesa: (.+)$", "Defense: {1}", "Defensa: {1}", "Soutenance : {1}", "Discussione: {1}"),
 (r"^Qualificação: (.+)$", "Qualifying exam: {1}", "Calificación: {1}", "Qualification : {1}", "Qualificazione: {1}"),
 (r"^(sex|sáb|seg|ter|qua|qui|dom) · (\d+)h(\d\d) · em (\d+) dias$", "{1*} · {2}:{3} · in {4} days", "{1*} · {2}:{3} · en {4} días", "{1*} · {2} h {3} · dans {4} jours", "{1*} · {2}:{3} · tra {4} giorni"),
 (r"^(sex|sáb|seg|ter|qua|qui|dom) · (\d+)h · em (\d+) dias$", "{1*} · {2}:00 · in {3} days", "{1*} · {2} h · en {3} días", "{1*} · {2} h · dans {3} jours", "{1*} · {2}:00 · tra {3} giorni"),
 (r"^(sex|sáb|seg|ter|qua|qui|dom) · (\d+)h(\d\d) · amanhã$", "{1*} · {2}:{3} · tomorrow", "{1*} · {2}:{3} · mañana", "{1*} · {2} h {3} · demain", "{1*} · {2}:{3} · domani"),
 (r"^(sex|sáb|seg|ter|qua|qui|dom) · (\d+)h(\d\d) · hoje$", "{1*} · {2}:{3} · today", "{1*} · {2}:{3} · hoy", "{1*} · {2} h {3} · aujourd'hui", "{1*} · {2}:{3} · oggi"),
 (r"^(sex|sáb|seg|ter|qua|qui|dom) · (\d+)h · amanhã$", "{1*} · {2}:00 · tomorrow", "{1*} · {2} h · mañana", "{1*} · {2} h · demain", "{1*} · {2}:00 · domani"),
 (r"^(sex|sáb|seg|ter|qua|qui|dom) · (\d+)h · hoje$", "{1*} · {2}:00 · today", "{1*} · {2} h · hoy", "{1*} · {2} h · aujourd'hui", "{1*} · {2}:00 · oggi"),
]
# Chamada das bancas no carrossel da Início (02/12/2026)
X13 += [("Próximas bancas · abertas ao público", "Upcoming committees · open to the public", "Próximas bancas · abiertas al público", "Prochains jurys · ouverts au public", "Prossime commissioni · aperte al pubblico")]
RX13 += [
 (r"^(sex|sáb|seg|ter|qua|qui|dom) · (\d+)h(\d\d)$", "{1*} · {2}:{3}", "{1*} · {2}:{3}", "{1*} · {2} h {3}", "{1*} · {2}:{3}"),
 (r"^(sex|sáb|seg|ter|qua|qui|dom) · (\d+)h$", "{1*} · {2}:00", "{1*} · {2}:00", "{1*} · {2} h", "{1*} · {2}:00"),
]
# Banca da Vanessa (03/12/2026)
X13 += [("quinta-feira, 10 de dezembro de 2026, 13h30 (Cuiabá) · 14h30 (Brasília)", "Thursday, December 10, 2026, 1:30 pm (Cuiabá) · 2:30 pm (Brasília)", "jueves, 10 de diciembre de 2026, 13:30 (Cuiabá) · 14:30 (Brasilia)", "jeudi 10 décembre 2026, 13 h 30 (Cuiabá) · 14 h 30 (Brasília)", "giovedì 10 dicembre 2026, 13:30 (Cuiabá) · 14:30 (Brasília)")]
