window.AIData = {
  prompts: [
    {
      cat: "Viestintä",
      title: "Sähköpostin viimeistely",
      text: "Paranna alla olevaa sähköpostia. Tee siitä [asiallinen/ystävällinen], selkeä ja enintään [150] sanaa. Säilytä kaikki faktat. Anna lopuksi kaksi vaihtoehtoista otsikkoriviä.\n\nSähköposti:\n[liitä teksti]",
    },
    {
      cat: "Viestintä",
      title: "Vaikean viestin muotoilu",
      text: "Toimi kokeneena asiakaspalvelun ammattilaisena. Kirjoita vastaus asiakkaalle, joka on tyytymätön [aihe]. Pahoittele, kerro mitä teemme asian korjaamiseksi ja ehdota seuraava askel. Sävy: empaattinen mutta ratkaisukeskeinen.",
    },
    {
      cat: "Tiivistäminen",
      title: "Kokousmuistion tiivistys",
      text: "Tiivistä alla oleva kokousmuistio muotoon:\n1. Tärkeimmät päätökset\n2. Toimenpiteet (kuka, mitä, mihin mennessä) taulukkona\n3. Avoimet kysymykset\n\nMuistio:\n[liitä teksti]",
    },
    {
      cat: "Tiivistäminen",
      title: "Selitä kuin olisin 12-vuotias",
      text: "Selitä [aihe] niin, että 12-vuotias ymmärtää. Käytä yhtä arkielämän vertausta ja enintään 120 sanaa. Lopuksi kerro yhdellä lauseella, miksi asia on tärkeä.",
    },
    {
      cat: "Markkinointi",
      title: "Somepäivitykset kampanjaan",
      text: "Olet B2B-markkinoinnin asiantuntija. Kirjoita 3 LinkedIn-päivitystä aiheesta [palvelu/tuote]. Kohderyhmä: [kohderyhmä]. Jokaisessa koukku ensimmäisellä rivillä, yksi konkreettinen hyöty ja selkeä toimintakehotus. Enintään 600 merkkiä per päivitys.",
    },
    {
      cat: "Markkinointi",
      title: "Verkkosivun tekstin arviointi",
      text: "Arvioi alla oleva verkkosivuteksti asiakkaan näkökulmasta. Pisteytä 1–5: selkeys, hyötykeskeisyys, uskottavuus, toimintakehotus. Perustele lyhyesti ja ehdota parannettu versio.\n\nTeksti:\n[liitä teksti]",
    },
    {
      cat: "IT ja koodi",
      title: "Koodin katselmointi",
      text: "Toimi senior-ohjelmistokehittäjänä. Katselmoi alla oleva [kieli]-koodi. Etsi bugit, tietoturvaongelmat ja suorituskykyongelmat. Listaa löydökset vakavuusjärjestyksessä ja anna korjattu koodi.\n\n```\n[liitä koodi]\n```",
    },
    {
      cat: "IT ja koodi",
      title: "Virheilmoituksen selvitys",
      text: "Saan seuraavan virheen ympäristössä [esim. Windows 11 / Excel / Python 3.12]:\n[virheilmoitus]\n\nSelitä mitä virhe tarkoittaa, todennäköisimmät syyt ja vaiheittainen korjausohje aloittaen helpoimmasta.",
    },
    {
      cat: "IT ja koodi",
      title: "Excel-kaava",
      text: "Tarvitsen Excel-kaavan, joka [kuvaa tavoite]. Data on sarakkeissa [A–D], otsikot rivillä 1. Anna kaava, selitä se osa kerrallaan ja kerro, miten sen saa toimimaan myös suomenkielisessä Excelissä.",
    },
    {
      cat: "Ideointi",
      title: "Ideointisessio",
      text: "Ideoi 10 erilaista tapaa [tavoite]. Ryhmittele ideat kolmeen luokkaan: nopeat voitot, keskipitkän aikavälin ja rohkeat kokeilut. Arvioi jokaiselle työmäärä (pieni/keskisuuri/suuri).",
    },
    {
      cat: "Ideointi",
      title: "Paholaisen asianajaja",
      text: "Toimi paholaisen asianajajana. Tässä on suunnitelmani: [suunnitelma]. Etsi 5 heikointa kohtaa, perustele miksi ne voivat epäonnistua ja ehdota jokaiseen vastatoimenpide.",
    },
    {
      cat: "Oppiminen",
      title: "Henkilökohtainen opettaja",
      text: "Haluan oppia [aihe]. Lähtötasoni on [aloittelija/keskitaso]. Tee 4 viikon opintosuunnitelma (2 h/viikko). Kysy minulta ensin 3 tarkentavaa kysymystä ennen suunnitelman tekemistä.",
    },
  ],

  guideDo: [
    "Kerro tekoälylle rooli, tehtävä, konteksti ja haluttu muoto – mitä tarkempi pyyntö, sitä parempi vastaus.",
    "Anna esimerkki halutusta lopputuloksesta (\"tee tällä tyylillä\").",
    "Pilko iso tehtävä pienempiin vaiheisiin ja jatka keskustelua iteroiden.",
    "Tarkista faktat, luvut ja lähteet aina itse ennen julkaisua.",
    "Anonymisoi henkilö- ja asiakastiedot ennen syöttämistä julkiseen palveluun.",
    "Käytä organisaatiosi hyväksymiä työkaluja, kuten Microsoft 365 Copilotia, luottamuksellisen datan kanssa.",
  ],
  guideDont: [
    "Älä syötä salasanoja, API-avaimia tai henkilötunnuksia julkisiin chatbotteihin.",
    "Älä luota sokeasti – tekoäly voi \"hallusinoida\" eli keksiä uskottavan kuuloisia virheitä.",
    "Älä julkaise tekoälyn tuottamaa sisältöä sellaisenaan ilman ihmisen tarkistusta.",
    "Älä anna tekoälyn tehdä yksin päätöksiä, jotka vaikuttavat ihmisiin (esim. rekrytointi).",
    "Älä unohda tekijänoikeuksia: tarkista kuvien ja tekstien käyttöoikeudet.",
    "Älä liitä koko tietokantaa – anna vain tehtävän kannalta tarpeellinen osa.",
  ],

  faq: [
    {
      q: "Lähteekö työkaluihin syöttämäni teksti Wintimelle?",
      a: "Ei. Kehotekirjasto, rakentaja, laskuri ja anonymisoija toimivat kokonaan selaimessasi. AI-chat lähettää viestit suoraan valitsemallesi palveluntarjoajalle (esim. OpenAI tai oma Azure-resurssisi) – ei Wintimen palvelimille.",
    },
    {
      q: "Mikä on token?",
      a: "Token on tekoälymallin käsittelemä tekstin palanen, tyypillisesti 3–4 merkkiä. Laskutus ja konteksti-ikkunan koko mitataan tokeneina. Suomen kieli kuluttaa yleensä enemmän tokeneita kuin englanti.",
    },
    {
      q: "Onko anonymisoija täysin luotettava?",
      a: "Ei mikään automaattinen työkalu ole. Anonymisoija tunnistaa yleiset rakenteiset tiedot (sähköposti, puhelin, henkilötunnus, IBAN jne.), mutta nimet ja vapaamuotoiset tunnisteet kannattaa lisätä käsin ja lopputulos tarkistaa aina.",
    },
    {
      q: "Mistä saan API-avaimen AI-chattiin?",
      a: "OpenAI-avaimen saat osoitteesta platform.openai.com. Azure OpenAI -avaimen ja endpointin löydät Azure-portaalista oman resurssisi kohdasta \"Keys and Endpoint\". Autamme mielellämme Azure-ympäristön pystytyksessä.",
    },
    {
      q: "Voiko Wintime auttaa tekoälyn käyttöönotossa yrityksessämme?",
      a: "Kyllä! Tarjoamme koulutuksia, Copilot-käyttöönottoja, tietoturvakartoituksia ja räätälöityjä AI-ratkaisuja. Ota yhteyttä sivun alalaidan lomakkeella.",
    },
  ],

  glossary: [
    ["Kehote (prompt)", "Tekoälylle annettu ohje tai kysymys."],
    ["LLM", "Large Language Model eli suuri kielimalli, kuten GPT tai Claude."],
    ["Token", "Tekstin palanen, jonka avulla malli käsittelee ja laskuttaa tekstiä."],
    ["Konteksti-ikkuna", "Kuinka monta tokenia malli voi käsitellä kerralla (syöte + vastaus)."],
    ["Hallusinaatio", "Tekoälyn tuottama uskottava mutta virheellinen tieto."],
    ["Temperature", "Säädin, joka määrää vastausten satunnaisuuden: matala = johdonmukainen, korkea = luova."],
    ["Järjestelmäkehote", "Taustaohje, joka määrää tekoälyn roolin ja käyttäytymisen koko keskustelun ajan."],
    ["RAG", "Retrieval-Augmented Generation: malli hakee vastauksen tueksi tietoa omista dokumenteistasi."],
    ["Agentti", "Tekoäly, joka voi suunnitella ja suorittaa monivaiheisia tehtäviä työkaluja käyttäen."],
    ["Copilot", "Microsoftin tekoälyavustaja, joka toimii mm. Wordissa, Excelissä, Teamsissa ja Outlookissa."],
    ["Few-shot", "Kehotetekniikka, jossa annetaan muutama esimerkki halutusta vastauksesta."],
    ["Fine-tuning", "Mallin jatkokoulutus omalla aineistolla tiettyyn tehtävään."],
  ],

  models: [
    { name: "GPT-4o mini", in: 0.15, out: 0.6, ctx: 128000 },
    { name: "GPT-4o", in: 2.5, out: 10, ctx: 128000 },
    { name: "GPT-4.1", in: 2, out: 8, ctx: 1000000 },
    { name: "Claude Sonnet", in: 3, out: 15, ctx: 200000 },
    { name: "Mukautettu", in: 1, out: 4, ctx: 128000 },
  ],
};
