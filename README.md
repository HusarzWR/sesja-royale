# SESJA ROYALE 6.1 — PRIMAL SPARK: ASCENSION

Statyczny interfejs bez bibliotek zewnętrznych. GitHub Pages: Settings → Pages → Deploy from a branch → main / (root) → Save. Backend Supabase. 81 starć w każdym zestawie, 100 osiągnięć, 10 klas. Oficjalne głosowania gościa są liczone osobno od Arcade.

## Wydanie 6.1

- [Gra](https://husarzwr.github.io/sesja-royale/index.html?v=6.1.3)
- [Podgląd portretów bez głosowania](https://husarzwr.github.io/sesja-royale/index.html?portrety&v=6.1.3)

Komplet 20 portretów znajduje się w `assets/characters/`. Po publikacji otwórz podgląd w nowej karcie. Sprawdź 20/20, podpisy, obie przemiany oraz przycisk kontroli układu. Brak pliku uruchamia szary portret zastępczy, a w razie awarii obu obrazków pozostaje skrót nazwiska. Podgląd nie wysyła głosów.

## Mapa kodu

- `app.js` obsługuje interfejs, zapisy, komunikację z serwerem, karty oraz raporty.
- `events.js` odtwarza stan fabuły z zatwierdzonych odpowiedzi. Zestawy i punktację oblicza backend. Nowe głosowania klasyczne mają do trzech dużych scen. Starsze zapisy zachowują poprzedni harmonogram.
- `portraits.js` przypisuje identyfikatory do grafik. `gallery.js` udostępnia osobny podgląd.
- `rector.js`, `askirka.js`, `a194.js`, `shift.js` i `flight.js` zawierają wydarzenia.
- `infinite.js`, `term.js` i `campus.js` obsługują tryb „Z lotu ptaka — Kampania”. Po pięciu semestrach gracz otrzymuje raport PNG i złotą ramkę ptaka w lokalnej gablocie. Wybór specjalizacji broni jest wyłączony, ewolucje nadal działają. Tryb odblokowuje zapisane oficjalne głosowanie. Stan lotu pozostaje na urządzeniu, a rekord można wysłać do osobnego rankingu.

## Kontrola zmian

Uruchom w katalogu repozytorium polecenia poniżej. Testy korzystają z lokalnych danych. Ostatni wymaga Playwright i Chromium.

```sh
node tests/events.cjs
node tests/absolute.cjs
node tests/classic.cjs
node tests/semester.cjs
node tests/cards.cjs
```

## Arcade Classic i Bounty Hunt

Bounty Hunt odblokowuje się po jednym ukończonym Arcade Classic. Wybierz dowolne niezdobyte osiągnięcie personalne. Misja obejmuje 25 starć i wymaga minimum 75% zgodności powtarzanych par. Serwer przyznaje wyłącznie cel misji, a nagrody za stan całej kolekcji są liczone oddzielnie. Postęp jest zapisywany na koncie po każdym starciu i można go wznowić z innego urządzenia. Misje nie wpływają na ranking ani liczniki pełnych przejść. Biblioteka 306 zweryfikowanych wariantów jest prywatna, po stronie backendu.

## Grafiki postaci

Zobacz `assets/characters/README.md` i `portraits.js`. Stałe identyfikatory postaci pozostają niezmienne. Gdy nie ma grafiki, aplikacja wyświetla inicjały.

## Uruchomienie lokalne

Uruchom statyczny serwer HTTP w katalogu repozytorium (np. `python -m http.server 8000`) i otwórz `http://localhost:8000`. Uwaga: aplikacja łączy się z rzeczywistym backendem, więc głosowanie gościa zapisuje się do oficjalnej bazy. Nie umieszczaj kluczy serwisowych, danych graczy ani indywidualnych odpowiedzi w repozytorium.

## Arcade Classic

Auto-Pilot symuluje 5, 10, 20 lub pozostałe starcia (z zatrzymaniem na grafice po 50). Strategie Chaos, Logika i Balans; opcjonalna chroniona postać. Serwer utrwala symulowane odpowiedzi i wyklucza osiągnięcia czasowe, gdy użyto automatu. Weteran sesji wymaga 41 ręcznych starć w każdym z 10 przejść. Klasy i kolekcja pozostają dostępne; tytuł ULTIMATE ASCENSION wymaga sesji ręcznej. Analizator pokazuje bieżące liczniki, porównania powtórzonych par i aktualnie spełnione progi klas, bez prognozowania. Wyłącznie Arcade Classic. Brak XP.
