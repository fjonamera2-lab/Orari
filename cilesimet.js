// Cilësimet e orarit. Ndrysho vetëm këtë skedar për të hapur/mbyllur orarin ose për të ndryshuar vitin.
// mbyllur: true  -> mësuesit shohin mesazhin e mbylljes.   mbyllur: false -> orari hapet normalisht.
// onesignal: App ID nga OneSignal për njoftimet në telefon (lëre bosh nëse nuk e përdor).
// grafiku: true -> shfaqet karta "Grafiku i testimeve" në faqen kryesore. false -> fshihet (edhe faqja e vetë tregon se nuk është e disponueshme).
// festa: datat e festave zyrtare që NDRYSHOJNË çdo vit (Pashkët, Bajramet). Formati: "YYYY-MM-DD": "Emri". Festat me datë fikse (1 Janar, 14 Mars, 1 Maj, 28-29 Nëntor, 8 Dhjetor, 25 Dhjetor...) janë tashmë brenda faqes.
// pushime: periudha pushimi për gjithë shkollën (p.sh. pushimet e dimrit): {nga:"2026-12-28", deri:"2027-01-03", titulli:"Pushimet e dimrit"}
// njoftime: mesazhe të lira për gjithë shkollën: {nga:"2026-12-09", deri:"2026-12-09", tekst:"Nesër mësimi fillon në 9:00"}  (nga/deri = data të përfshira)
// titulli dhe mesazhi mund të lihen bosh: atëherë del teksti i gatshëm.
window.ORARI_CILESIMET = {
  "viti": "2026–2027",
  "mbyllur": false,
  "grafiku": false,
  "titulli": "",
  "mesazhi": "",
  "festa": {
    "2026-09-07": "Ditë pushimi (Dita e Shenjtërimit të Nënë Terezës)",
    "2026-11-23": "Ditë pushimi (Dita e Alfabetit)",
    "2026-11-30": "Ditë pushimi (Dita e Pavarësisë)",
    "2026-12-01": "Ditë pushimi (Dita e Çlirimit)",
    "2027-03-09": "Fitër Bajrami",
    "2027-03-15": "Ditë pushimi (Dita e Verës)",
    "2027-03-28": "Pashkët Katolike",
    "2027-03-29": "Ditë pushimi (e hëna pas Pashkëve Katolike)",
    "2027-05-02": "Pashkët Ortodokse",
    "2027-05-03": "Ditë pushimi (Dita e Punëtorëve)",
    "2027-05-04": "Ditë pushimi (e hëna pas Pashkëve Ortodokse)",
    "2027-05-16": "Kurban Bajrami"
  },
  "pushime": [
    {"nga": "2026-12-24", "deri": "2027-01-04", "titulli": "Pushimet e dimrit"},
    {"nga": "2027-06-19", "deri": "2027-08-31", "titulli": "Pushimet verore"}
  ],
  "njoftime": [],
  "onesignal": "6aebe0c8-3b54-4bc5-a6f9-a1860ce3c584"
};
