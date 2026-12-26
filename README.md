![Laden – geheime Produktseite](docs/banner.svg)

# Laden – der Prank-Shop für deinen Bruder

![Status](https://img.shields.io/badge/Status-fertig-brightgreen)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![Android](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white)
![Lizenz](https://img.shields.io/badge/Lizenz-MIT-green)

[![APK herunterladen](https://img.shields.io/badge/⬇%20APK%20herunterladen-Laden--1.0.0.apk-FF9900?style=for-the-badge)](../../releases/latest)

**Laden** ist eine Android-App im Shop-Look. Du zeigst deinem Bruder „Produkte“, die es so nie gab: ein RC-Mini-Auto, das richtig fährt, ein Bobbycar, eine PlayStation 5 – mit teuren Preisen. Du kannst eigene Produkte anlegen, Preise ändern und alles wieder löschen. Nur ein Scherz: Es wird nichts bestellt und nichts bezahlt.

## Funktionen

- **20 fertige Produkte** mit Bild, Preis, UVP, Sterne-Bewertung und Beschreibung (RC-Mini-Auto, Bobbycar, Drohne, E-Bike, PS5 …)
- **Eigenes Produkt hinzufügen** – mit Name, Preis, UVP, Marke, Badge, Kategorie, Beschreibung und eigenem Foto vom Handy
- **Preis bearbeiten** – Preis, UVP und alle anderen Angaben ändern
- **Produkt löschen** – mit Sicherheitsabfrage „Ja, löschen“
- **Suchen**, **Favoriten** und **Meine Bestellungen**
- **Alles bleibt gespeichert** – auf dem Handy, ohne Konto und ohne Internet

## Screenshots

| Startseite | Preis bearbeiten | Löschen |
| --- | --- | --- |
| ![Startseite](docs/01-start.jpg) | ![Preis bearbeiten](docs/03-preis-bearbeiten.jpg) | ![Löschen](docs/04-loeschen.jpg) |

## Download

[**Laden-1.0.0.apk herunterladen**](../../releases/latest)

Die fertige APK hängt an jedem [Release](../../releases/latest) unter „Assets“.

### Installation

1. APK auf das Android-Handy laden.
2. Die Datei antippen.
3. Falls gefragt: „Unbekannte Apps installieren“ für den Browser oder Dateimanager erlauben.
4. „Installieren“ wählen und die App **Laden** öffnen.

Die App braucht kein Internet und keine Berechtigungen. Sie läuft ab Android 8.0 (API 26).

## Technik

- Android-App mit einer `WebView` (`de.prankmarkt.app`), die die Oberfläche aus `app/assets/` offline lädt
- Oberfläche: HTML, CSS und JavaScript ohne Framework
- Daten: `localStorage` auf dem Gerät (`laden_items_v1`, `laden_fav_v1`, `laden_view_v1`)
- Produktbilder: SVG-Quellen in `tools/img-src.tar.gz`, der Build rendert daraus JPG (600 × 600)
- Build ohne Gradle: `tools/build.sh` (aapt2 → javac → d8 → zipalign → apksigner)
- GitHub Actions baut die APK bei jedem Tag `v*` und hängt sie an das Release (`.github/workflows/release.yml`)

## Hinweis

- Alle Preise, Bestellungen, Marken und Bewertungen sind erfunden.
- „In den Warenkorb“ ist ein Scherz und bestellt nichts.
- Kein echtes Amazon: Name, Logo und Gestaltung sind eigenständig („Laden“).

## Lizenz

MIT – siehe [LICENSE](LICENSE).
