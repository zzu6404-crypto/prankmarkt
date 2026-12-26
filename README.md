<p align="center">
  <img src="docs/banner.svg" alt="Laden – Dein Spaß-Shop zum Pranken" width="100%">
</p>

<h1 align="center">Laden</h1>

<p align="center">
  <a href="https://github.com/zzu6404-crypto/prankmarkt/actions/workflows/release.yml"><img src="https://img.shields.io/github/actions/workflow/status/zzu6404-crypto/prankmarkt/release.yml?label=Build" alt="Build"></a>
  <img src="https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white" alt="Android 8.0+">
  <img src="https://img.shields.io/github/license/zzu6404-crypto/prankmarkt" alt="MIT Lizenz">
</p>

<p align="center">
  <a href="../../releases/latest"><img src="https://img.shields.io/badge/⬇%20APK%20herunterladen-Releases-FF9900?style=for-the-badge&labelColor=131921" alt="APK herunterladen"></a>
</p>

**Laden** ist eine Android-App im modernen Shop-Design für Spaß-Pranks. Sie sieht aus wie ein großer Online-Shop, ist aber nur zum Scherzen: Du zeigst deinem Bruder „seine“ Bestellung oder „gekaufte“ Produkte und verkaufst sie ihm danach wieder – mit selbst gesetzten Preisen. Alles ist erfunden, es wird nichts bestellt und nichts bezahlt.

## Funktionen

- **Alle 20 Beispielprodukte mit echten Fotos:** RC-Mini-Auto (bis 35 km/h), Bobbycar-Klassiker und mehr – als echte, frei lizenzierte Fotografien (keine Illustrationen, keine KI-Bilder) direkt in der App und APK, komplett offline sichtbar.
- **Modernes, rundes Design:** große abgerundete Karten und Buttons, weiche Schatten, Suchleiste oben, Badges wie BESTSELLER, ANGEBOT und NEU, Bestellübersicht.
- **Light und Dark Mode:** heller Modus als Standard, dunkler Modus im Menü umschaltbar – wird gespeichert.
- **Bestellstatus umschalten:** „Bestellt“, „Versand wird vorbereitet“, „Zugestellt“, „Storniert“ und „Neu gekauft“ (setzt das Bestelldatum auf heute) – direkt in „Meine Bestellungen“.
- **Schnell bearbeiten und löschen:** Bestellungen und Produkte direkt aus der Bestellübersicht oder der Produktseite ändern, Preise anpassen oder löschen (mit Sicherheitsfrage).
- **Eigene Produkte anlegen:** Name, Preis, UVP, Marke, Badge, Kategorie, Beschreibung und eigenes Bild aus Galerie/Datei – ohne Foto gibt es automatisch ein sauberes Fallback-Bild.
- Suche, Favoriten, „Meine Bestellungen“ mit Bestellnummer, Datum, Bild und Status, Warenkorb-Hinweis und Menü.
- Alles wird auf dem Handy gespeichert: Nach dem Neustart sind Produkte, Preise, Status und Theme noch da.

## Screenshots

Echte Screenshots der App (390×844, dunkler Modus im letzten Bild):

| Startseite | Produktdetails | Preis bearbeiten |
| --- | --- | --- |
| ![Startseite](docs/shot-01-start.png) | ![Produktdetails](docs/shot-02-detail.png) | ![Preis bearbeiten](docs/shot-03-preis.png) |

| Produkt löschen | Meine Bestellungen | Status ändern |
| --- | --- | --- |
| ![Produkt löschen](docs/shot-04-loeschen.png) | ![Bestellungen](docs/shot-05-bestellungen.png) | ![Status ändern](docs/shot-06-status.png) |

| Status „Versand wird vorbereitet“ | Dark Mode |
| --- | --- |
| ![Status geändert](docs/shot-07-status-neu.png) | ![Dark Mode](docs/shot-08-dark.png) |

## Download & Installation

1. Öffne die **[Releases](../../releases/latest)** und lade die Datei `Laden-1.2.0.apk` herunter.
2. Tippe die APK auf dem Android-Handy an. Android fragt, ob die App aus dieser Quelle installiert werden darf – erlaube es für den Browser bzw. Dateimanager.
3. Installieren und **„Laden“** öffnen.

Voraussetzung: Android 8.0 oder neuer. Die App braucht keine Internetverbindung und keine Berechtigungen.

Hinweis: Ist noch eine ältere Laden-Version installiert, lehnt Android die Installation eventuell wegen einer anderen Signatur ab. Deinstalliere die alte Version dann zuerst.

## Technik

- Natives Android-Projekt ohne Gradle: `MainActivity` zeigt die Oberfläche in einem WebView, die komplett aus HTML/CSS/JS besteht und offline im APK liegt.
- Bilder: 20 echte Fotos `app/assets/img/p01.jpg` bis `p20.jpg` (je 600×600 Pixel) plus `fallback.svg`, direkt im Projekt und unter `assets/img/` in der APK. `data.js` verweist relativ auf `img/pNN.jpg`. Alte gespeicherte Pfade (`assets/img/pNN.jpg`, `img/pNN.svg`) werden beim Laden automatisch auf `img/pNN.jpg` umgeschrieben; kaputte Bilder fallen auf `fallback.svg` zurück.
- Daten werden nur lokal gespeichert (`localStorage`), es gibt keinen Server und keine Bestellungen.
- Paket `de.prankmarkt.app`, Version 1.2.0, Min-SDK 26, Target-SDK 34.
- Bauen: `tools/build.sh` (aapt2 → javac → d8 → zipalign → apksigner); JDK 17 und Android SDK 35 nötig. Ein Push eines Tags `v*` baut die APK automatisch, erzeugt Screenshots mit `tools/screenshots.js` und committet sie nach `docs/`.
- Rechtlicher Hinweis: Das Design ist nur vom großen Online-Shop inspiriert; die App heißt „Laden“ und hat kein fremdes Logo. Die Fotos zeigen echte Produkte und Marken, nur zur Veranschaulichung im Spaß-Shop. Nutze die App nur für harmlose Scherze.

## Bildnachweise

Alle Produktfotos sind echte Fotografien unter freien Lizenzen. Für die App wurden sie quadratisch zugeschnitten und auf 600×600 Pixel verkleinert; bei CC-BY- und CC-BY-SA-Fotos gilt die Lizenz auch für diese Ausschnitte. Pexels-Fotos stehen unter der [Pexels-Lizenz](https://www.pexels.com/license/), Creative-Commons-Fotos unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) oder [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/), CC0-Fotos sind gemeinfrei.

| Produkt | Foto von | Quelle | Lizenz |
| --- | --- | --- | --- |
| RC Mini-Racer | DS stories | [Pexels 9227215](https://www.pexels.com/photo/yellow-and-black-monster-truck-toy-9227215/) | Pexels |
| Bobbycar Klassik Rot | JuergenL | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bobbycar.jpg) | CC BY-SA 3.0 |
| Baustein-Kiste | Alan Chia | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lego_Color_Bricks.jpg) | CC BY-SA 2.0 |
| Spielzeug-Familie mit Pferd | grunzibaer | [Pexels 5956211](https://www.pexels.com/photo/toys-on-the-grass-field-5956211/) | Pexels |
| Hot-Wheels-Mini-Racer | Hans Herrington | [Pexels 19206595](https://www.pexels.com/photo/colorful-cars-toys-collection-19206595/) | Pexels |
| Trampolin | Freek Wolsink | [Pexels 31627819](https://www.pexels.com/photo/child-bouncing-on-a-trampoline-outdoors-31627819/) | Pexels |
| Drohne Sky Pilot 4K | ninosouza | [Pexels 8459532](https://www.pexels.com/photo/a-drone-camera-flying-in-the-air-8459532/) | Pexels |
| Nemesis Kawaii Puppe | Boko Shots | [Pexels 20144906](https://www.pexels.com/photo/cute-girl-doll-in-dress-20144906/) | Pexels |
| Gummibärchen Familienpack | Forbfruit | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Forbys_Gummibaerchen_XXL.jpg) | CC BY-SA 3.0 |
| Tretroller X-Flip | 丁 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vintage_micro.jpg) | CC BY-SA 3.0 |
| Powerbank | ready made | [Pexels 3921704](https://www.pexels.com/photo/photo-of-black-power-bank-3921704/) | Pexels |
| Over-Ear-Kopfhörer Sonic 900 | digitalpush.net | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sony-WH-1000XM3-kabellose-Bluetooth-Noise-Cancelling-Kopfhoerer.3.jpg) | CC BY 4.0 |
| Spielkonsole Switch Pro | Michael Adeleye | [Pexels 6993182](https://www.pexels.com/photo/a-close-up-shot-of-a-nintendo-switch-6993182/) | Pexels |
| E-Bike Stadt-Flitzer | Team EVELO | [Pexels 15009900](https://www.pexels.com/photo/a-black-and-white-electric-bike-sitting-in-the-grass-15009900/) | Pexels |
| Schokolade Le Noir 70% | Mx. Granger | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Green_and_Black%27s_dark_chocolate_bar_2.jpg) | CC0 |
| Smart-TV Galaxy Vision 75 | Houzlook | [Pexels 3423817](https://www.pexels.com/photo/black-flat-screen-tv-on-the-wall-3423817/) | Pexels |
| Smartwatch Watch Ultra 2 | Pangalau | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Apple_Watch_Ultra_2.jpg) | CC BY-SA 4.0 |
| Schaumstoff-Blaster X-Strike | Gabriel | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Nerf_Shockwave.jpg) | CC BY-SA 4.0 |
| Softair Kompakt | Алексей Трефилов | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Colt_1911_airsoft_02.jpg) | CC BY-SA 4.0 |
| PlayStation 5 Pro | Pascal | [Pexels 32967534](https://www.pexels.com/photo/playstation-5-with-dualsense-controller-32967534/) | Pexels |

MIT-Lizenz – siehe [LICENSE](LICENSE).
