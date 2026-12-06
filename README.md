# SESJA ROYALE 4.1 — PRIMAL SPARK: ASCENSION

Statyczny interfejs bez bibliotek zewnętrznych. GitHub Pages: Settings → Pages → Deploy from a branch → main / (root) → Save. Backend Supabase. 81 starć w każdym zestawie, 100 osiągnięć, 10 klas. Oficjalne głosowania gościa są liczone osobno od Arcade.

## Arcade Classic i Bounty Hunt

Bounty Hunt odblokowuje się po jednym ukończonym Arcade Classic. Wybierz dowolne niezdobyte osiągnięcie personalne. Misja obejmuje 25 starć i wymaga minimum 75% zgodności powtarzanych par. Serwer przyznaje wyłącznie cel misji, a nagrody za stan całej kolekcji są liczone oddzielnie. Postęp jest zapisywany na koncie po każdym starciu i można go wznowić z innego urządzenia. Misje nie wpływają na ranking ani liczniki pełnych przejść. Biblioteka 306 zweryfikowanych wariantów jest prywatna, po stronie backendu.

## Grafiki postaci

Zobacz `assets/characters/README.md` i `portraits.js`. Stałe identyfikatory postaci pozostają niezmienne. Gdy nie ma grafiki, aplikacja wyświetla inicjały.

## Uruchomienie lokalne

Uruchom statyczny serwer HTTP w katalogu repozytorium (np. `python -m http.server 8000`) i otwórz `http://localhost:8000`. Uwaga: aplikacja łączy się z rzeczywistym backendem, więc głosowanie gościa zapisuje się do oficjalnej bazy. Nie umieszczaj kluczy serwisowych, danych graczy ani indywidualnych odpowiedzi w repozytorium.
