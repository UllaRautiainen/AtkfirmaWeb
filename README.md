# Wintime AI-asema

Avaruusteemainen staattinen sivusto, joka tarjoaa työkaluja tekoälyn turvalliseen ja tehokkaaseen käyttöön. Ei build-vaihetta eikä riippuvuuksia – pelkkää HTML:ää, CSS:ää ja JavaScriptiä.

## Työkalut

| Työkalu | Kuvaus |
| --- | --- |
| Kehotekirjasto | Valmiit kehotteet kategorioittain, haku, kopiointi ja siirto chattiin |
| Kehoterakentaja | Kokoaa kehotteen roolista, tehtävästä, kontekstista ja muodosta + laatuarvio |
| Token-laskuri | Arvioi tokenit, hinnan per pyyntö ja kuukausikulut (hinnat muokattavissa) |
| Anonymisoija | Korvaa sähköpostit, puhelinnumerot, henkilötunnukset, IBANit, Y-tunnukset, korttinumerot, IP-osoitteet ja nimet paikkamerkeillä; palauttaa ne vastaukseen |
| AI-chat | OpenAI, Azure OpenAI tai OpenAI-yhteensopiva rajapinta käyttäjän omalla avaimella, striimaus; demotila ilman avainta |
| Pikaopas | Hyvät käytännöt, UKK ja haettava sanasto |

Kaikki käsittely tapahtuu selaimessa. AI-chat lähettää viestit suoraan käyttäjän valitsemalle palveluntarjoajalle.

## Rakenne

```
index.html
assets/css/style.css
assets/js/starfield.js   tähtitaivasanimaatio
assets/js/data.js        kehotteet, opas, sanasto, mallien hinnat (muokkaa sisältöä täällä)
assets/js/tools.js       kirjasto, rakentaja, laskuri, anonymisoija, opas
assets/js/chat.js        AI-chat
assets/js/main.js        navigointi, välilehdet, yhteydenottolomake
```

## Paikallinen esikatselu

```powershell
py -m http.server 8000
```

Avaa http://localhost:8000.

## Julkaisu GitHub Pagesiin

1. Luo GitHubiin repository ja vie tiedostot sinne:
   ```powershell
   git init
   git add .
   git commit -m "Wintime AI-asema"
   git branch -M main
   git remote add origin https://github.com/<organisaatio>/<repo>.git
   git push -u origin main
   ```
2. GitHubissa: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, valitse `main` ja `/ (root)`.
3. Sivusto julkaistaan osoitteeseen `https://<organisaatio>.github.io/<repo>/`. Oman domainin voi asettaa samalla sivulla (Custom domain).

`.nojekyll`-tiedosto estää Jekyll-käsittelyn, joten tiedostot julkaistaan sellaisenaan.

## Mukautus

- **Yhteydenottolomake:** GitHub Pages ei aja palvelinkoodia, joten lomake avaa sähköpostiohjelman. Vastaanottaja on `CONTACT_EMAIL`-vakiossa tiedostossa `assets/js/main.js`.
- **Mallien hinnat:** `models`-taulukko tiedostossa `assets/js/data.js`. Hinnat ovat esimerkkejä – tarkista ajantasaiset hinnat palveluntarjoajalta.
- **AI-chat ja Azure OpenAI:** Azure-resurssin CORS-asetusten on sallittava kutsut sivuston osoitteesta.
