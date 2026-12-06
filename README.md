# SESJA ROYALE 4.2 — PRIMAL SPARK: ASCENSION

Statyczny interfejs bez bibliotek zewnętrznych. GitHub Pages: Settings → Pages → Deploy from a branch → main / (root) → Save. Backend Supabase. 81 starć w każdym zestawie, 100 osiągnięć, 10 klas. Oficjalne głosowania gościa są liczone osobno od Arcade.

## Arcade Classic i Bounty Hunt

Bounty Hunt odblokowuje się po jednym ukończonym Arcade Classic. Wybierz dowolne niezdobyte osiągnięcie personalne. Misja obejmuje 25 starć i wymaga minimum 75% zgodności powtarzanych par. Serwer przyznaje wyłącznie cel misji, a nagrody za stan całej kolekcji są liczone oddzielnie. Postęp jest zapisywany na koncie po każdym starciu i można go wznowić z innego urządzenia. Misje nie wpływają na ranking ani liczniki pełnych przejść. Biblioteka 306 zweryfikowanych wariantów jest prywatna, po stronie backendu.

## Grafiki postaci

Zobacz `assets/characters/README.md` i `portraits.js`. Stałe identyfikatory postaci pozostają niezmienne. Gdy nie ma grafiki, aplikacja wyświetla inicjały.

## Uruchomienie lokalne

Uruchom statyczny serwer HTTP w katalogu repozytorium (np. `python -m http.server 8000`) i otwórz `http://localhost:8000`. Uwaga: aplikacja łączy się z rzeczywistym backendem, więc głosowanie gościa zapisuje się do oficjalnej bazy. Nie umieszczaj kluczy serwisowych, danych graczy ani indywidualnych odpowiedzi w repozytorium.

## Arcade Classic 4.2

Auto-Pilot symuluje 5, 10, 20 lub pozostałe starcia (z zatrzymaniem na grafice po 50). Strategie Chaos, Logika i Balans; opcjonalna chroniona postać. Serwer utrwala symulowane odpowiedzi i wyklucza osiągnięcia czasowe, gdy użyto automatu. Weteran sesji wymaga 41 ręcznych starć w każdym z 10 przejść. Klasy i kolekcja pozostają dostępne; tytuł ULTIMATE ASCENSION wymaga sesji ręcznej. Analizator pokazuje bieżące liczniki, porównania powtórzonych par i aktualnie spełnione progi klas, bez prognozowania. Wyłącznie Arcade Classic. Brak XP.
