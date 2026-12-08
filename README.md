# ORARI-MESIMOR

## Skedarët e rinj (shtresa e përmirësimeve)
| Skedari | Ç'bën |
|---|---|
| `orari-plus.css` | Fonts lokale, tema e çelët, karta "Tani / Më pas", detajet e pamjes |
| `orari-core.js` | Logjika "ç'ka tani / ç'vjen më pas" (përdoret kudo) |
| `orari-plus.js` | Dita e sotme, kujtesa e klasës, yll "Orari im", rrëshqitje, kërkim klase, ikona |
| `kryefaqja.js` | Përshëndetja dhe karta "Orari im" në faqen kryesore |
| `tema.js` | Butoni ☀️/🌙 (ndjek telefonin, e mban mend zgjedhjen) |
| `fonts/` | Outfit dhe JetBrains Mono (nuk varet më nga Google) |

## Kur rigjeneron `orari_dita.html` / `orari_kp.html`
Gjenerimi i ri i fshin lidhjet me këta skedarë. Duhet të ekzistojnë këto 3 gjëra:

1. Në `<head>`, në vend të lidhjes së Google Fonts:
```html
<script src="tema.js"></script>
<link rel="preload" href="fonts/outfit.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="orari-plus.css">
```
2. Në `<meta name="viewport">` hiqe `maximum-scale=1.0` (që të lejohet zmadhimi).
3. Në fund, para `</body>`:
```html
<script src="orari-core.js"></script>
<script src="orari-plus.js"></script>
```
Mbetet e domosdoshme që data të jetë në formën `<div class="upd">Përditësuar: ...</div>` (e lexojnë njoftimet).

## Provë e shpejtë e orëve
Shto `?koha=2026-12-08T10:40` te linku (p.sh. `orari_dita.html?koha=2026-12-08T10:40`) për të parë si duket orari në atë çast.

## Pas publikimit
`sw.js` u ngrit në `orari-v18`, kështu telefonat marrin skedarët e rinj vetë.
