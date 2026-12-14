// Chemin du build dans l'arbre passif. C'est CE fichier qu'on modifie pour faire évoluer le build.
// Chaque phase = liste ordonnée d'identifiants de nœuds (dans l'ordre où tu prends les points).
// Les identifiants viennent de l'arbre officiel GGG 1.0 (arbre/data.json). Un nœud survolé dans le widget affiche son id.
window.BUILD={
  depart:"54447",
  phases:[
    {nom:"Phase 1 · Acte 1",couleur:"#6fd08c",noeuds:["4739", "22419", "18407", "47555", "39886", "56935", "34058", "36286", "14033", "34553", "57710", "40783", "15358", "10320", "41905", "14548", "59541"]},
    {nom:"Phase 2 · Actes 2-3",couleur:"#e0b34a",noeuds:["3443", "55180", "59376", "46358", "50423", "38856", "49357", "58651", "5777", "30979", "44733", "10742", "8357", "38972", "41991", "61026", "32194", "28002", "49938", "15580", "61977", "61471", "49153"]},
    {nom:"Phase 3 · Actes 3-6 et cartes",couleur:"#b07cf0",noeuds:["28458", "22393", "1447", "14945", "39037", "1826", "60685", "2254", "1433", "15782", "53675", "59498", "54814", "34840", "29148", "11679", "15885", "56956", "54632", "36507", "49512", "14543", "5314", "29009", "59362", "50720", "30523", "62677", "46554", "48611", "4271", "62887", "30494", "39710", "51821", "20115", "63243", "48160", "37778"]},
  ],
  ascendance:{
    depart:"32699",
    // essai 1 : Vassal de K'Tash · essai 2 : Chair altérée · essai 3 : Volonté de Beidat · essai 4 : Molosse fidèle
    noeuds:["23880","13174","7793","18348","8854","46644","39470","17754"],
    variante:{nom:"Variante des guides : Main de Beidat au 4e essai",noeuds:["46016","24039"]}
  }
};
