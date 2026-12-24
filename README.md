# Zguby i zwierzaki – Radomsko
Adres: https://zguby.radomskolastminute.pl (GitHub Pages, `CNAME` – nie usuwać).
- Ogłoszenia są w Supabase (funkcje `zguby_*`). Każde czeka na zatwierdzenie, znika po 30 dniach.
- `ustawienia.js`: adres bazy i klucz publiczny. Nigdy nie wpisywać klucza secret ani service_role.
- Zadanie „Czy czekają ogłoszenia” co pół godziny w dzień sprawdza kolejkę, sprząta stare dane i zakłada zgłoszenie w Issues. Zamyka je samo.
- Po zmianie podnieść `?v=` w `index.html` i `sw.js` oraz `CACHE` w `sw.js`.
