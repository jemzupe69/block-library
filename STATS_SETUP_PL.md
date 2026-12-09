# Uruchomienie licznika Block Library

Strona jest na GitHub Pages, dlatego wspólny licznik wszystkich odwiedzających wymaga małego zaplecza. Ten projekt używa Cloudflare Worker + KV. Odwiedzający nie muszą mieć konta ani się logować, żeby wejść na stronę lub pobrać plik.

## 1. Utwórz bazę KV

1. Zaloguj się do Cloudflare.
2. Otwórz **Workers & Pages → KV**.
3. Utwórz namespace o nazwie `block-library-stats`.

## 2. Utwórz Worker

1. Otwórz **Workers & Pages → Create → Worker**.
2. Nazwij go np. `block-library-stats`.
3. Otwórz edytor kodu i zastąp przykładowy kod całą zawartością pliku `stats-worker.js` z repozytorium.
4. Wybierz **Settings → Bindings → Add → KV Namespace**.
5. Ustaw nazwę zmiennej dokładnie na `STATS` i wybierz namespace `block-library-stats`.
6. Zapisz i kliknij **Deploy**.

## 3. Podłącz Worker do strony

1. Skopiuj adres Workera, np. `https://block-library-stats.NAZWA.workers.dev`.
2. W repozytorium otwórz plik `app.js`.
3. Znajdź `const STATS_ENDPOINT = "";`.
4. Wklej adres Workera między cudzysłowy, bez ukośnika na końcu.
5. Zapisz zmianę w GitHubie.

Licznik zapisuje osobno unikalne przeglądarki odwiedzające stronę danego dnia oraz każde kliknięcie rzeczywistego pobrania. Identyfikator odwiedzającego jest losowy i przechowywany lokalnie w przeglądarce do końca danego dnia; nie wymaga konta. Dzień zmienia się o północy czasu polskiego (Europe/Warsaw). Wartości są globalne dla wszystkich odwiedzających; logowanie nie jest wymagane.

## Pobieranie plików

Link pobierania w karcie zasobu musi mieć atrybut `data-download`, np.:

```html
<a class="resource-download" href="ADRES_PLIKU" data-download download>Pobierz</a>
```

Licznik zwiększa się dopiero po kliknięciu rzeczywistego linku pobierania. Nie zwiększaj licznika przy samym wyświetleniu karty.

## Ważne

KV jest prostym magazynem odpowiednim dla niewielkiego ruchu. Przy bardzo dużej liczbie jednoczesnych pobrań warto przejść na bazę z atomowymi inkrementacjami. Worker dopuszcza wyłącznie żądania z adresu GitHub Pages tej strony.
