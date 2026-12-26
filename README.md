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

- **Alle 20 Beispielprodukte mit echten Bildern:** RC-Mini-Auto (bis 35 km/h), Bobbycar-Klassiker und mehr – als SVG-Bilder direkt in der App und APK, komplett offline sichtbar.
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

1. Öffne die **[Releases](../../releases/latest)** und lade die Datei `Laden-1.1.0.apk` herunter.
2. Tippe die APK auf dem Android-Handy an. Android fragt, ob die App aus dieser Quelle installiert werden darf – erlaube es für den Browser bzw. Dateimanager.
3. Installieren und **„Laden“** öffnen.

Voraussetzung: Android 8.0 oder neuer. Die App braucht keine Internetverbindung und keine Berechtigungen.

Hinweis: Ist noch eine ältere Laden-Version installiert, lehnt Android die Installation eventuell wegen einer anderen Signatur ab. Deinstalliere die alte Version dann zuerst.

## Technik

- Natives Android-Projekt ohne Gradle: `MainActivity` zeigt die Oberfläche in einem WebView, die komplett aus HTML/CSS/JS besteht und offline im APK liegt.
- Bilder: 20 eigene SVG-Dateien `app/assets/img/p01.svg` bis `p20.svg` plus `fallback.svg`, direkt im Projekt und unter `assets/img/` in der APK. `data.js` verweist relativ auf `img/pNN.svg`. Alte gespeicherte Pfade (`assets/img/pNN.jpg`) werden beim Laden automatisch umgeschrieben; kaputte Bilder fallen auf `fallback.svg` zurück.
- Daten werden nur lokal gespeichert (`localStorage`), es gibt keinen Server und keine Bestellungen.
- Paket `de.prankmarkt.app`, Version 1.1.0, Min-SDK 26, Target-SDK 34.
- Bauen: `tools/build.sh` (aapt2 → javac → d8 → zipalign → apksigner); JDK 17 und Android SDK 35 nötig. Ein Push eines Tags `v*` baut die APK automatisch, erzeugt Screenshots mit `tools/screenshots.js` und hängt beides an das Release.
- Rechtlicher Hinweis: Das Design ist nur vom großen Online-Shop inspiriert; die App heißt „Laden“ und hat kein fremdes Logo. Nutze sie nur für harmlose Scherze.

MIT-Lizenz – siehe [LICENSE](LICENSE).
