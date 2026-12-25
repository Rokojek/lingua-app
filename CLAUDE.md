# Aplikacja do nauki języków (roboczo: LinguaApp)

## Cel
Webowa aplikacja do nauki języków obcych, oparta na otwartych słownikach i zbiorach zdań. Uczeń ćwiczy słuchanie, mówienie i pisanie, widzi obrazki do słówek, rozmawia z AI w roli native speakera i zalicza test na koniec każdego działu.

Pierwsza para językowa: **hiszpański (język docelowy) uczony z angielskiego (język bazowy)**. Architektura od początku musi obsługiwać dowolne pary (np. ES z PL, JA z EN), bez przepisywania kodu.

Właściciel: grafik, nie programista na co dzień. Komunikacja ze mną po polsku, kod, nazwy i komentarze po angielsku.

## Zasady pracy
- Pracujemy etapami (niżej). Nie zaczynaj kolejnego etapu bez mojej akceptacji.
- Przed większą zmianą pokaż krótki plan. Po każdym etapie: co działa, jak to uruchomić, co zostało.
- Commituj małymi krokami z czytelnymi opisami.
- Nie dodawaj płatnych usług bez pytania. Na start wszystko ma działać za darmo i lokalnie.
- Klucze API tylko w `.env.local`, nigdy w kodzie ani w repo. Dodaj `.env.example`.
- Każdy importowany zasób (zdanie, nagranie, obrazek) zapisuje w bazie źródło, autora i licencję. Aplikacja ma stronę "Źródła i licencje".
- Projektuj mobile first. Ja zajmuję się designem, więc zostaw czysty, spójny system komponentów i tokenów (kolory, typografia, odstępy w jednym miejscu), żebym mógł go łatwo przestylować.

## Stack (propozycja, możesz zakwestionować z uzasadnieniem)
- Next.js (App Router) + TypeScript + Tailwind CSS
- Baza: SQLite + Prisma lokalnie, gotowe do przeniesienia na Postgres (np. Supabase) przy publikacji
- Powtórki: algorytm FSRS (biblioteka `ts-fsrs`)
- Mowa: na start Web Speech API w przeglądarce (synteza mowy do słuchania, rozpoznawanie mowy do mówienia, najlepiej w Chrome). Warstwa abstrakcji, żeby później podmienić na lepszy TTS/STT (np. Whisper, ElevenLabs)
- AI native speaker: Anthropic API wywoływane wyłącznie z serwera (route handler), klucz w `.env.local`
- Testy: Vitest dla logiki, Playwright dla kluczowych ścieżek

## Źródła danych (darmowe)
| Co | Źródło | Licencja / uwagi |
|---|---|---|
| Zdania z tłumaczeniami | Tatoeba (eksporty: sentences, links, sentences_with_audio) | CC-BY 2.0 FR, nagrania mają własne licencje per autor, zapisuj je |
| Słownik, odmiana, IPA, przykłady | Wiktionary przez gotowe zrzuty JSON z Wiktextract (kaikki.org) | CC-BY-SA, wymagane podanie źródła |
| Lista najczęstszych słów | publiczne listy frekwencyjne (np. FrequencyWords oparte na napisach) | sprawdź licencję przed użyciem |
| Obrazki do słówek | Pexels API, Pixabay API, Openverse API | darmowe klucze, zapisuj autora i link |
| Nagrania wymowy słów | Wikimedia Commons / Lingua Libre | CC-BY-SA, zapisuj autora |

Filmy: NIE kopiujemy filmów ze stocków (nie mają dialogów, nie uczą języka). Zamiast tego: scenki z obrazkiem + dialog czytany przez TTS, a w przyszłości opcjonalne osadzanie filmów z YouTube (embed, bez pobierania).

Import danych robią skrypty w `scripts/` uruchamiane lokalnie. Surowe pliki w `data/raw/` (w .gitignore), przetworzone dane trafiają do bazy. Skrypty mają być powtarzalne i obsługiwać parametr pary językowej.

## Model treści
- **Language pair**: język bazowy + docelowy
- **Course** → **Unit** (dział, np. "Jedzenie", poziom A1) → **Lesson** → **Exercise**
- **Lexeme**: słowo z formami, IPA, tłumaczeniem, obrazkiem, nagraniem, poziomem CEFR
- **Sentence**: zdanie z tłumaczeniem i opcjonalnym nagraniem
- **Asset**: obrazek / audio z polami source, author, license, url
- **UserProgress**: stan FSRS per element, wyniki testów, historia
- Pole na przyszłość: **NativeSpeaker** / **Session** (zapraszanie prawdziwych native speakerów), na razie tylko w modelu danych

Działy i lekcje na start generuj półautomatycznie: lista frekwencyjna + tematy A1, dopasowane zdania z Tatoeby, które używają głównie już poznanych słów.

## Typy ćwiczeń
Słuchanie:
- usłysz słowo/zdanie i wybierz obrazek lub tłumaczenie
- dyktando (wpisz to, co słyszysz)
- zwolnione odtwarzanie

Mówienie:
- powtórz zdanie, rozpoznawanie mowy porównuje z wzorcem i pokazuje, które słowa nie przeszły
- odpowiedz na pytanie ustnie

Pisanie:
- przetłumacz zdanie (z tolerancją akcentów i drobnych literówek, ale z informacją o błędzie)
- ułóż zdanie z rozsypanych słów
- uzupełnij lukę / odmień czasownik

Obrazki:
- dopasuj słowo do obrazka, opisz obrazek

## Testy działów
- Na koniec każdego działu test mieszający słuchanie, mówienie i pisanie
- Próg zaliczenia (np. 80%) odblokowuje kolejny dział
- Raport po teście: wynik per umiejętność i lista słów do powtórki

## AI native speaker
- Rozmowa tekstowa i głosowa z postacią (np. Lucía z Madrytu) na temat bieżącego działu
- Poziom języka AI dopasowany do poziomu ucznia (używa głównie poznanych słów)
- Po rozmowie: poprawki błędów z krótkim wyjaśnieniem w języku bazowym
- Limity zapytań i obsługa braku klucza API (wtedy funkcja wyłączona z komunikatem)

## Etapy
1. **Fundament**: projekt, baza, model danych, system komponentów, konfiguracja pary językowej, strona Źródła i licencje.
   Gotowe gdy: aplikacja startuje lokalnie, jest pusty kurs ES←EN widoczny w UI.
2. **Import danych**: skrypty Tatoeba + Wiktextract + lista frekwencyjna, wygenerowanie pierwszych 3 działów A1.
   Gotowe gdy: w bazie są słowa, zdania, nagrania z licencjami, 3 działy mają lekcje.
3. **Ćwiczenia pisania i obrazki**: typy pisane + pobieranie obrazków z API z atrybucją.
4. **Słuchanie i mówienie**: Web Speech API, dyktando, powtarzanie z oceną.
5. **Powtórki FSRS i postęp**: kolejka powtórek, statystyki.
6. **Testy działów**.
7. **AI native speaker**.
8. **Publikacja**: konta użytkowników, Postgres, hosting, PWA (instalacja na telefonie).
Później: kolejne pary językowe, prawdziwi native speakerzy, gamifikacja.

@AGENTS.md

## Decyzje (nadpisują specyfikację powyżej)
- Na razie projekt hobbystyczny, później może komercyjny: importujemy tylko materiały z licencją dopuszczającą użytek komercyjny (bez CC BY-NC).
- Mobile first, ale układ na PC ma być równie dobry.
- LLM w aplikacji: Gemini API (darmowy limit), za warstwą abstrakcji. Treści (listy słów, notatki gramatyczne, kontrola jakości) przygotowuje Claude Code.
- Obrazki: zdjęcia ze stocków, ikony tam, gdzie zdjęcie nie ma sensu.
- Kontrola treści automatyczna, bez ręcznego zatwierdzania. W aplikacji przycisk „zgłoś błąd”.
- Działy powstają z manifestów w `content/units/`, lista frekwencyjna służy tylko do sortowania.
- Audio do słuchania generowane z góry lokalnym TTS (np. Piper), Web Speech tylko do rozpoznawania mowy.
- NativeSpeaker / Session dojdą dopiero, gdy będą potrzebne.
- Prisma przypięta do 7.x (CLI i klient muszą mieć tę samą wersję).
- W tekstach nie używamy długich pauz.
- Dwa kursy hiszpańskiego: z polskiego (domyślny) i z angielskiego. Każda nowa treść musi mieć obie wersje.
- Nagrania ludzi z Tatoeby pomijamy: prawie wszystkie mają licencję NC lub nie mają żadnej. Dźwięk robi Piper (głos davefx, CC0).
- Przed Etapem 5: lekcje są odtwarzane od zera przy każdym `db:setup`, więc postęp zapisujemy przy słowach, zdaniach i działach, nie przy lekcjach.
- Ćwiczenia powstają na bieżąco z materiału lekcji (`src/lib/exercises`), nie są zapisane w bazie. Tabela Exercise została usunięta.
- Inne poprawne odpowiedzi: pole `accept` (i `acceptEn` dla kursu z angielskiego) w `content/`. Zgłoszenia ucznia zostają na jego urządzeniu, wysyła je sam z Ustawień.
- Ocena odpowiedzi: brak akcentu lub jedna literówka zalicza z uwagą, ale nie ñ/n, nie końcówki i nie pary typu tú/tu.
- Zdjęcia: Pixabay (Pexels wstrzymał wydawanie kluczy). Wybór w `content/image-picks`, autorzy w `content/images`, pliki u nas, bo Pixabay nie pozwala linkować do swoich.
- `notWith` w `content/image-picks`: słowa, których zdjęcia można pomylić. Nigdy nie trafiają razem do ćwiczenia "Wybierz zdjęcie".
- Bez zdjęć zostają słowa, których nie da się pokazać jednoznacznie (np. syn, córka, brat, siostra).
- Od 2026-12-24 uczymy chorwackiego (z polskiego i angielskiego), bo będzie tester.
- Zdania chorwackie są nasze własne (źródło "linguaapp"), bo w Tatoebie jest mało prostych. Podpowiedzi psa to pole `tip` w `content/units`.
- Głos chorwacki: Gemini Flash-Lite TTS (kobieta Sulafat, mężczyzna Achird), nagrywany z góry skryptem. Darmowy limit to 10 zapytań dziennie, więc jedno zapytanie czyta 40 tekstów, a drugi model sprawdza każdy kawałek. Głosy: `src/config/voices.ts`.
- Kolejność nagrań (2026-12-25): najpierw głos kobiecy dla wszystkich tekstów, potem męski. Kobiecy (`mainVoice`) musi być zawsze, a gdzie męskiego jeszcze nie ma, czyta kobiecy.
- Wygląd: dalmatyńczyk Točka, mapa wysp, flagi. Rysunki w `src/components/art`, kolory w `tokens.css` (`--color-art-*`).
- Mówienie (Etap 4, pierwsza część): na końcu ćwiczeń zdania na głos, także jako odpowiedź na pytanie psa (`content/talks`). Rozpoznaje je przeglądarka (`src/lib/speech/recognizer.ts`), a gdy nie potrafi, uczeń nagrywa się i porównuje z lektorem. Błąd w mówieniu nic nie kosztuje, można je też pominąć.
- Gramatyka: jedna zasada na lekcję w `content/grammar/hr.json` (notatka i 6 pytań), pokazywana po słówkach, w ćwiczeniach i w zakładce Gramatyka. Hiszpański ma na razie tylko ściągi działów.
- Wybór języka i lektora jest w Ustawieniach. Hiszpański jest znów do wyboru. Styleguide działa pod `/styleguide`, ale nie ma go w menu.
- Zakładka Mówienie (`/courses/<kurs>/speaking`): wszystkie zdania kursu z podziałem na lekcje. Zdanie liczy się do postępu, gdy zostało dobrze powiedziane choć raz (rozpoznajemy je po treści), także w zwykłych ćwiczeniach.
- Aplikacja to gotowe pliki bez serwera (`output: "export"`) na GitHub Pages: https://rokojek.github.io/lingua-app/. Baza SQLite służy tylko do zbudowania stron. Tabele użytkowników i postępów w schemacie czekają na Etap 8.
- Postępy, głos, ostatni kurs i zgłoszenia są w localStorage (`src/lib/learner.ts`), osobno na każdym urządzeniu. Lekcje nie są zablokowane.
- Offline: `scripts/finish-export.mts` tworzy `sw.js`, który zapisuje na telefonie całą aplikację (ok. 17 MB) i potem pobiera tylko zmiany.
- Publikacja: `npm run publish:app`. Publiczne repo dostaje same pliki, bez lokalnej historii (jest w niej prywatny e-mail). Nie używaj zwykłego `git push`. Na innej gałęzi niż `main` to samo polecenie tylko zapisuje ją w repo, aplikacja się nie zmienia. Użytkownik chce (2026-12-25), żeby repo było na bieżąco z nową pracą.
- Główne przyciski lekcji trzyma na dole ekranu `ActionBar`.
- Cel kursu (zaakceptowany 2026-12-25): od A1 do C2, ok. 80 działów na język: A1 12, A2 14, B1 16, B2 18, C1 12, C2 8. Od B2 potrzebne też dłuższe teksty, słuchanie i rozmowa z AI oraz sprawdzenie treści przez native speakera.
- Kolejność: hiszpańskie głosy Gemini, potem pełne A1, potem pierwsze działy A2.
- Działy A1: 1 Poznawanie ludzi, 2 Jedzenie i picie, 3 Rodzina i dom, 4 Dzień i czas, 5 Miasto i droga, 6 Zakupy i ubrania, 7 Szkoła i praca, 8 Wolny czas, 9 Pogoda i pory roku, 10 Ciało i zdrowie, 11 Podróże, 12 Plany i zaproszenia.
- Test poziomujący (gotowy 2026-12-25, zrobiony przed A2 na prośbę użytkownika): nad mapą nowego kursu „Zaczynam od zera” albo „Sprawdź mój poziom”, potem także w Ustawieniach. Pyta o jeden dział naraz (4 pytania, dozwolony 1 błąd) i połowi zakres, więc na 12 działów wystarcza do 16 pytań (`src/lib/exercises/placement.ts`). Zna tylko działy, które są w aplikacji, i sam obejmie nowe. Wynik to pole `known` w postępie ucznia.
- Nowe działy powstają na gałęzi `a1-units` i trafiają do `main` dopiero z nagraniami.
