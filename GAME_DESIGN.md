# DOKLE, BRE? UNLIMITED 🇷🇸
## Kompletna produktna, dizajnerska i tehnička specifikacija

Ovaj dokument je glavni izvor istine za razvoj igre. Obuhvata mehaniku, sadržaj, izgled, tok partije, mapu, bodovanje, bazu pitanja, naloge, lige, administraciju, bezbednost, mobilni prikaz i kriterijume prihvatanja.

**Osnovna ideja:** nezavisna srpska igra inspirisana principom „Dokle, bre?“ i formatom Pointless. Igrač ne pogađa jedan unapred zamišljen odgovor. Na svako pitanje postoji veliki broj različitih tačnih pojmova. Igrač bira jedan od njih, a retkost tog odgovora među stvarnim igračima određuje pređenu kilometražu.

Ne kopirati tuđi izvorni kod, privatnu bazu pitanja, logotipe ili zaštićene ilustracije. Napraviti sopstvenu implementaciju i vizuelne elemente, ali sa prepoznatljivim osećajem kviza, putovanja i table kakav korisnik traži.

---

# 1. Identitet i vizuelni pravac

## 1.1. Kako igra treba da izgleda

Dizajn treba da bude **kao kvizaška tabla / putna tabla**, u duhu originalne igre „Dokle, bre?“ — a ne kao generička SaaS kontrolna tabla, mobilna forma ili običan kviz sa belim karticama.

Vizuelna inspiracija:
- tabla kviza: jasno odvojena polja, veliki brojevi, oznake rundi, semaforski prikaz bodova i čitljiva hijerarhija;
- putna signalizacija: putokazi, kilometraža, oznake gradova, smerokazi, putne table, linija puta;
- originalna igra „Dokle, bre?“: minimalistički, brz, direktan i pregledan interfejs sa mapom/putovanjem kao glavnim motivom;
- Srbija: državna zastava, nazivi gradova na srpskom, lokalni motivi i prepoznatljiva geografija.

**Ne praviti:** preterano zaobljene SaaS kartice, ogromne prazne hero sekcije, apstraktne gradient pozadine umesto mape, nasumične ikonice bez značenja, ni ekran koji izgleda kao admin panel.

## 1.2. Tabla glavne igre

Glavni ekran je jedna velika kompozicija, kao digitalna kvizaška tabla:

1. **Gornja traka**
   - logo/naziv „Докле, бре?“ i oznaka 🇷🇸 SRB;
   - navigacija: Igra, Pravila, Rang-lista, Lige, Profil;
   - prijava/korisnički meni;
   - diskretna oznaka dnevne partije i datuma.

2. **Glavna putna tabla / mapa**
   - geografski prepoznatljiva mapa Srbije kao centralni vizuelni element;
   - ruta od Subotice do Vranja, sa gradovima i kilometražom;
   - jasno istaknuta trenutna pozicija igrača, cilj Vranje i sledeći grad;
   - animirano prevozno sredstvo na ruti;
   - oznake pređenih i predstojećih deonica;
   - ukupno pređeni kilometri prikazani velikim, semaforskim brojem.

3. **Tabla od osam rundi**
   - osam numerisanih polja / stanica;
   - svako polje pokazuje grupu, status (čeka, aktivno, završeno, promašaj) i osvojene kilometre;
   - boja i ikonica razlikuju četiri grupe;
   - nakon završetka runde polje se zaključava i rezultat ostaje vidljiv.

4. **Aktivna kartica pitanja**
   - jasno ime jedne od četiri grupe;
   - pitanje u velikom, lako čitljivom tekstu;
   - eventualno precizno ograničenje u zagradi;
   - odbrojavanje 3–2–1 pre početka;
   - veliki tajmer od 25 sekundi;
   - polje za odgovor i dugme „Potvrdi“;
   - status validacije, bez skrivanja pitanja ili pomeranja elemenata.

5. **Tabla rezultata runde**
   - odgovor koji je prihvaćen;
   - procenat igrača koji je dao isti odgovor, kada je statistika dovoljno pouzdana;
   - prevozno sredstvo i osnovni kilometri;
   - množilac brzine i konačni kilometri;
   - animacija pomeranja vozila na mapi.

6. **Donja informativna traka**
   - preostala pitanja;
   - pravila, privatnost, uslovi;
   - napomena o zvaničnom sajtu i nezavisnosti projekta.

## 1.3. Paleta i tipografija

Zadržati postojeći tamni vizuelni identitet projekta, ali približiti ga kvizaškoj/putnoj tabli:
- tamna grafitna ili skoro crna osnova;
- tamnozelene površine;
- svetlozelena za aktivnu rutu i pozitivne ishode;
- žuta/oker za upozorenja, tajmer i putokaze;
- svetla slova visokog kontrasta;
- crvena samo za istek vremena, grešku ili opasnost;
- jasna, snažna sans-serif tipografija; brojevi kilometara i tajmera moraju biti naročito čitljivi.

Dizajn mora biti konzistentan. Ne menjati vizuelni identitet bez razloga i ne praviti potpuno drugačiji stil po ekranima.

## 1.4. Ilustracije i ikonografija

Slikovitost je obavezna:
- mapa Srbije u SVG-u ili drugom skalabilnom formatu;
- put, putokazi i markeri gradova;
- vozila kao originalne SVG ilustracije ili kvalitetni simboli/emoji;
- ikonice četiri grupe;
- zastava Srbije;
- vizuelne oznake tajmera, kilometraže, brzine i statusa runde;
- male ilustracije/teksture koje podsećaju na putnu signalizaciju i kviz-studio.

Ne svoditi celu igru na tekst i dugmad. Tekstualni unos odgovora jeste potreban, ali ostatak iskustva mora biti vizuelan.

## 1.5. Responzivnost

- Desktop: tabla i mapa mogu biti u dve kolone, sa mapom dominantnom i rundama/pitanjem u jasno organizovanom panelu.
- Tablet: mapa iznad ili pored kartice pitanja; osam rundi u mreži.
- Mobilni: mapa ostaje vidljiva i čitljiva, ali se može prikazati kao kompaktna interaktivna tabla; pitanje, tajmer i unos odgovora su prioritet; osam rundi u horizontalnoj traci ili mreži 4×2.
- Ne sme biti horizontalnog skrolovanja cele stranice.
- Dugmad i polja moraju biti pogodna za dodir.

---

# 2. Pravila igre i glavna mehanika

- Jedna zvanična dnevna partija po igraču.
- Dnevna partija se resetuje u ponoć po vremenskoj zoni Europe/Belgrade.
- Svakog dana postoji jedan zajednički set od tačno osam pitanja za sve igrače.
- Osam pitanja: tačno dva iz svake od četiri grupe.
- Svako pitanje traje 25 sekundi.
- Igrač unosi jedan pojam po pitanju.
- Prvi prihvaćeni odgovor zaključava rundu.
- Ako odgovor nije prepoznat, sistem odmah prikazuje poruku i dozvoljava novi pokušaj dok vreme ne istekne.
- Ako vreme istekne ili igrač ne unese tačan odgovor, osvaja 0 km.
- Posle osam pitanja prikazuje se ukupni rezultat, pozicija na mapi i pregled svih rundi.
- Zvanični dnevni rezultat računa se samo iz prve zvanične partije tog dana.

## 2.1. Šta znači „mnogo tačnih odgovora“

Ovo je najvažnije pravilo sadržaja.

Pitanje mora da ima **mnogo različitih mogućih tačnih odgovora** — različite gradove, reke, filmove, životinje, reči, izvođače ili druge pojmove. Nije dovoljno da jedna osoba/pojam ima deset načina pisanja.

Dobri formati:
- „Grad ili opština u Srbiji koji počinje slovom B (bez Beograda).“
- „Reka u Srbiji duža od 50 km koja se ne uliva direktno u Dunav ili Savu.“
- „Planina u Srbiji sa vrhom višim od 1.500 metara (bez Kopaonika i Stare planine).“
- „Evropska država koja nema izlaz na more i nema slovo A u imenu.“
- „Morska životinja koja nije riba i počinje slovom M.“
- „Predmet koji se obično nalazi u kuhinji i počinje slovom C.“
- „Domaća rok ili pop grupa iz bivše Jugoslavije čije ime počinje slovom E.“
- „Film reditelja Kventina Tarantina ili Kristofera Nolana.“
- „Srpski sportista ili sportistkinja sa osvojenom olimpijskom medaljom, uz jasno navedena isključenja.“
- „Kolač ili poslastica sa Balkana, bez navedenih najpoznatijih primera.“

Loš format:
- pitanje sa jednim tačnim odgovorom;
- pitanje gde je jedini odgovor poznat samo po jednoj trivijalnoj činjenici;
- pitanje sa nejasnim granicama („poznata ličnost“, „dobra pesma“, „velika reka“ bez kriterijuma);
- pitanje čiji odgovor zavisi od subjektivnog mišljenja;
- pitanje sa neproverljivim ili zastarelim uslovima.

Svako pitanje mora imati jasan kriterijum, granice, dozvoljene odgovore i isključenja. Pitanja treba da budu raznovrsna i kreativna, a ne samo promena početnog slova u istom šablonu.

---

# 3. Četiri stalne grupe

Ove grupe su fiksne. Teme/tagovi nikada ne zamenjuju grupe i ne pojavljuju se kao novi glavni izbori.

## 3.1. SRBIJA 🇷🇸
Domaći kontekst:
- gradovi, opštine, naselja i sela;
- reke, jezera, planine, pećine, banje, nacionalni parkovi;
- manastiri, crkve, tvrđave, spomenici i kulturna baština;
- istorija, dinastije, vladari, bitke, naučnici i pronalazači;
- domaći filmovi, serije, glumci, reditelji, pozorište;
- muzičari, bendovi, pesme i Evrovizija;
- sportisti, klubovi, reprezentacije i sportski rekordi;
- lokalni brendovi, hrana, običaji, izrazi i internet kultura.

## 3.2. OPŠTE 🌍
Široko opšte znanje:
- geografija sveta, države, gradovi, ostrva, mora i reke;
- biologija, životinje, biljke, gljive i ekologija;
- hemija, fizika, astronomija i nauka;
- istorija, civilizacije, događaji i ličnosti;
- sport, olimpijske discipline, rekordi;
- zastave, valute, jezici i simboli;
- ljudsko telo, medicina kao opšte znanje, predmeti i zanimanja.

## 3.3. RAZIGRANO 🎲
Kreativni i asocijativni zadaci:
- reči sa određenim brojem slova;
- reči koje počinju/završavaju određenim slovom;
- reči koje sadrže određena slova ili samoglasnike;
- predmeti u kući, školi, kuhinji, kupatilu ili automobilu;
- jela, kolači, začini, boje i nijanse;
- zanimanja, zanati i alati;
- životinje, biljke i predmeti po neobičnom kriterijumu;
- pesme i naslovi sa imenima, brojevima ili gradovima;
- svakodnevni anglicizmi, turcizmi i lokalni izrazi;
- asocijacije i jezičke igre sa proverljivim pravilom.

## 3.4. KVIZ 🧠
Enciklopedija i pop-kultura:
- Oskari, Nobelove nagrade i druga priznanja;
- filmovi, reditelji, glumci, animacija;
- knjige, pisci, književni likovi;
- bendovi, izvođači, albumi i pesme;
- video-igre, likovi i gejming istorija;
- mitologija, religije i folklor kao istorijsko-kulturna tema;
- svetski rekordi, poznate ličnosti i istorijski događaji;
- Formula 1, tenis, fudbal, košarka i drugi sportovi;
- serije, franšize, stripovi i popularna kultura.

---

# 4. Baza pitanja — standard, generisanje i kontrola kvaliteta

## 4.1. Cilj od 10.000 pitanja

Cilj je najmanje 10.000 jedinstvenih, kvalitetnih pitanja. To je cilj, ne tvrdnja da je baza već gotova.

Ne popunjavati bazu automatski lošim duplikatima. Broj se priznaje tek kada su pitanja:
1. jedinstvena po tekstu i suštini;
2. raspoređena u jednu od četiri grupe;
3. proverena na tačnost kriterijuma;
4. potkrepljena izvorima ili jasnim uredničkim obrazloženjem;
5. obezbeđena sa velikim skupom različitih odgovora;
6. očišćena od dvosmislenosti i zastarelih činjenica;
7. pregledana i odobrena.

## 4.2. Minimalni sadržaj jednog pitanja

Svaki zapis treba da sadrži:
- stabilan ID;
- tekst pitanja na srpskom;
- grupu: `srbija`, `opste`, `razigrano` ili `kviz`;
- težinu;
- skup različitih tačnih odgovora;
- normalizovane varijante i alias-e svakog odgovora;
- eksplicitna isključenja;
- objašnjenje;
- izvore;
- izvore za svaki odgovor kad god je moguće;
- oznake/tagove za internu pretragu;
- autora/generator i seriju generisanja;
- status: draft, review, approved, rejected, retired;
- datum poslednje provere;
- kvalitet i napomene urednika.

## 4.3. Širina odgovora

- Standardno najmanje 8 različitih validnih odgovora; poželjno 15–50+ kod širokih pitanja.
- Jedan odgovor sa više varijanti pisanja računa se kao jedan pojam, ne kao više odgovora.
- Pitanje sa manje od 5 mogućih pojmova po pravilu se odbacuje ili preformuliše.
- Svaki odgovor mora stvarno da zadovoljava sva ograničenja pitanja.
- Pitanje ne sme biti objavljeno ako je lista odgovora nepotpuna toliko da bi opravdani odgovori igrača bili odbijani.

## 4.4. Raznovrsnost

Ne praviti 10.000 varijacija od nekoliko šablona. Mešati:
- geografske i istorijske kriterijume;
- kulturne i pop-kulturne reference;
- jezičke zagonetke;
- predmete i svakodnevni život;
- lokalne i svetske teme;
- kombinacije više uslova;
- pitanja sa isključenjima;
- pitanja koja traže manje poznate, ali proverljive pojmove.

Memovi i domaća internet kultura moraju imati sopstveni pažljivo uređivan sadržaj. Wikidata nije dovoljan izvor za mimove, viralne izraze i savremene lokalne fore.

## 4.5. Anti-duplikat sistem

Duplikat nije samo identičan tekst. Sistem mora da proverava:
- identičan tekst nakon normalizacije;
- vrlo sličan tekst;
- isti kriterijum preformulisan drugim rečima;
- isti skup odgovora pod drugim naslovom;
- pitanja koja su semantički ista.

Svako pitanje dobija fingerprint i semantički pregled. Ako je suštinski isto pitanje već korišćeno, kandidat se odbacuje.

## 4.6. Nikad ponovljena pitanja

- Pitanje iz zvanične dnevne partije ne sme se ponovo koristiti u budućim zvaničnim dnevnim partijama.
- Isti set od osam pitanja važi za sve igrače istog dana.
- Jedinstvenost se sprovodi transakcijski u bazi, ne samo u browser-u.
- Sačuvati istoriju dnevnih setova i status svakog pitanja.
- Ako nema dovoljno odobrenih pitanja, sistem ne sme tiho da vrati stara pitanja. Treba prikazati kontrolisanu poruku i zatražiti dopunu banke.

---

# 5. Dnevni set i tok partije

## 5.1. Dnevni set

- Tačno 8 pitanja.
- Tačno 2 pitanja iz svake od 4 grupe.
- Isti set za sve igrače tog dana.
- Dan se računa po Europe/Belgrade.
- Set se generiše jednom, zaključava i čuva u bazi.
- Redosled grupa i pitanja treba da bude uravnotežen, a ne da se dve iste grupe nižu jedna za drugom bez razloga.

## 5.2. Pre početka

Početni ekran prikazuje:
- naslov igre i zastavu;
- mapu/rutu Subotica–Vranje;
- dnevni izazov;
- osam polja table;
- ime/nadimak igrača ili prijavu;
- dugme za početak;
- kratko objašnjenje da se traže različiti mogući pojmovi.

## 5.3. Svaka runda

1. Aktivira se polje runde na tabli.
2. Prikaže se grupa i pitanje.
3. Sledi odbrojavanje 3–2–1.
4. Počinje 25 sekundi.
5. Igrač unosi jedan pojam i potvrđuje.
6. Sistem normalizuje i proverava odgovor.
7. Ako nije priznat, prikazuje jasnu poruku i omogućava novi pokušaj dok vreme traje.
8. Ako jeste priznat, zaključava rundu i računa retkost/brzinu.
9. Prikazuje prevoz, kilometre i pomeranje na mapi.
10. Igrač prelazi na sledeće polje table.

## 5.4. Pogrešan odgovor i istek vremena

- Nepoznat odgovor: „Odgovor nije prepoznat — pokušaj ponovo.“
- Odgovor koji krši ograničenje: objasniti da ne ispunjava konkretan uslov, ako to može bez otkrivanja rešenja.
- Istek vremena: „Radovi na putu“ / 0 km.
- Promašaj ne sme da zamrzne rundu pre isteka vremena ako igrač još ima pravo na novi pokušaj.
- Kad vreme istekne, runda se zaključava.

## 5.5. Završni ekran

Prikazati:
- ukupne kilometre;
- grad do kog je igrač stigao;
- mapu sa završnom pozicijom;
- napredak prema Vranju;
- svih osam rundi;
- odgovor, prevozno sredstvo, brzinski množilac i kilometre;
- najčešće i najređe odgovore drugih igrača kada postoje validni podaci;
- prijavu nepriznatog odgovora;
- dugme za deljenje rezultata.

---

# 6. Odgovori, normalizacija i prijave

## 6.1. Normalizacija

Prihvatanje treba da podrži:
- latinicu i ćirilicu;
- velika/mala slova;
- slova sa kvačicama i bez njih;
- č/ć/c, š/s, ž/z, đ/dj;
- razlike u razmacima, crticama, apostrofima i interpunkciji;
- poznate skraćene oblike i varijante imena;
- samo prezime kada je to dovoljno jednoznačno;
- proverene strane nazive i transliteracije.

## 6.2. Tipfeleri

Fuzzy matching može da pomogne za sitne greške, ali ne sme da pretvara pogrešan pojam u tačan. Prag zavisi od dužine odgovora i mora biti konzervativan. Tačan normalizovan odgovor ili odobren alias ostaje autoritativan.

## 6.3. Prijava nepriznatog odgovora

Igrač može da prijavi odgovor ako smatra da je validan:
- čuva se originalni unos, pitanje, igrač i datum;
- admin vidi kriterijum pitanja i izvore;
- admin može da prihvati/odbije prijavu uz razlog;
- ako je prihvaćena, svi pogođeni igrači dobijaju korekciju rezultata;
- sve korekcije imaju audit zapis;
- ne sme se tiho menjati istorija rezultata.

---

# 7. Bodovanje, prevoz i brzina

## 7.1. Sedam osnovnih nivoa prevoza

Od češćeg odgovora ka ređem:

| Prevoz | Osnovni km |
|---|---:|
| 🚶 Pešice | 12 |
| 🚲 Bajs | 30 |
| 🚆 Voz | 54 |
| 🚌 Autobus | 84 |
| 🚗 Automobil | 120 |
| ✈️ Avion | 150 |
| 🚁 Helikopter | 220 |

Nivoi se dodeljuju prema stvarnom udelu igrača koji su tog dana dali identičan prihvaćen odgovor. Pragovi moraju biti jasno definisani i verzionisani u konfiguraciji bodovanja.

## 7.2. Brzinski množilac

| Vreme odgovora | Množilac |
|---|---:|
| Do 5 sekundi | ×1,3 |
| Više od 5 do 12 sekundi | ×1,15 |
| Više od 12 do 20 sekundi | ×1,0 |
| Više od 20 sekundi | ×0,9 |

Konačni kilometri = osnovni kilometri × množilac. Pravilo za zaokruživanje mora biti isto na serveru i u prikazu.

## 7.3. Dinamička retkost

- Procenат се рачуна из стварних, прихваћених одговора јединствених играча за то питање тог дана.
- Не рачунати више покушаја истог играча као више играча.
- Не користити измишљене/унапред попуњене проценте.
- Рани резултати могу бити означени као привремени ако је број учесника мали.
- Када се дневни узорак увећа, проценти се ажурирају по истом, јавно дефинисаном правилу.
- Сачувати snapshot коначне статистике и верзију алгоритма ради проверљивости.

## 7.4. Anti-cheat

- Само прва званична партија у дану улази у ранг-листу.
- Replay/поновна игра, ако постоји, служи само за забаву.
- Replay не мења статистику реткости, званичне километре, низ дана ни лиге.
- Време се мери на серверу; не веровати browser тајмеру као извору истине.
- Сервер проверава редослед питања, временски прозор, статус игре и већ предат одговор.
- Дупли submit не сме дупло да додели километре.

---

# 8. Ruta kroz Srbiju — mapa i kilometraža

Virtuelna ruta ima 1.200 km. Stvarna drumska udaljenost nije isto što i igračka kilometraža.

| Stanica | Virtuelni km |
|---|---:|
| Subotica | 0 |
| Sombor | 60 |
| Zrenjanin | 130 |
| Novi Sad | 200 |
| Šabac | 290 |
| Beograd | 370 |
| Valjevo | 450 |
| Užice | 530 |
| Čačak | 620 |
| Kragujevac | 710 |
| Kraljevo | 790 |
| Kruševac | 870 |
| Niš | 960 |
| Leskovac | 1.070 |
| Vranje | 1.200 |

## 8.1. Geografska mapa

Mapa Srbije mora biti glavni deo iskustva:
- koristiti geografски veran SVG outline Srbije sa jasno prikazanim granicama;
- položaje gradova odrediti koordinatama, ne ručnim nasumičnim rasporedom;
- povezati stanice linijom rute;
- marker igrača se pomera duž stvarne putanje;
- obeležiti Suboticu kao start, Vranje kao cilj;
- istaknuti trenutni grad i sledeću stanicu;
- omogućiti da korisnik razume gde se nalazi bez čitanja dugog teksta.

Ako se koristi granica sa spornim teritorijalnim prikazom, izabrati neutralan i dosledan geografski izvor i jasno dokumentovati poreklo podataka. Ne crtati netačnu mapu ili proizvoljan oblik.

## 8.2. Napredak preko 1.200 km

Vranje ostaje cilj rute. Igrači sa izuzetnim rezultatom mogu preći preko 1.200 km:
- marker može nastaviti u vizuelni „bonus“ segment;
- prikazati „Preko cilja“ i dodatne kilometre;
- ne pomerati marker nazad na Vranje niti sakriti višak rezultata.

---

# 9. Nalozi, statistika i društvene funkcije

## 9.1. Prijava i profil

Planirati:
- Google prijavu;
- jedinstveni nadimak;
- profilnu sliku ili inicijale;
- ukupne kilometre;
- dnevne rezultate;
- broj odigranih partija;
- niz uzastopnih dana (streak);
- lične rekorde;
- istoriju odgovora;
- kolekciju/istoriju prevoznih sredstava.

Funkcije se ne prikazuju kao aktivne dok autentifikacija i backend nisu stvarno povezani.

## 9.2. Dnevna i ukupna rang-lista

- dnevni plasman;
- ukupni plasman;
- rangiranje po ligama;
- pravila za izjednačenja;
- prikaz datuma i broja učesnika;
- zaštita od ponovnog obračunavanja.

## 9.3. Privatne lige

- korisnik kreira ligu;
- dobija jedinstveni pozivni kod/link;
- prijatelji ulaze pomoću koda;
- dnevna i ukupna tabela članova;
- vlasnik može da upravlja članovima;
- liga ne menja zvanična pravila bodovanja.

## 9.4. Dokle Više? / pretplatnički režim

Moguće buduće pogodnosti:
- arhiva prethodnih dana;
- ponovna igra;
- detaljna lična statistika;
- izbor izgleda vozila;
- privatne opcije prikaza.

Pretplata nikada ne sme da omogući menjanje zvaničnog dnevnog rezultata, uticaj na retkost odgovora ili dodatne zvanične pokušaje.

## 9.5. Regionalna navigacija

Predvideti dizajnerski prostor za regionalne verzije:
- 🇷🇸 SRB — ova igra;
- 🇭🇷 HR — samo ako postoji dozvoljen i funkcionalan link;
- 🇧🇦 BiH — samo ako postoji dozvoljen i funkcionalan link.

Ne prikazivati nepostojeće verzije kao funkcionalne.

---

# 10. Deljenje rezultata

Generisati vizuelnu karticu/tekst za deljenje:
- naslov „Докле, бре? 🇷🇸“;
- datum;
- ukupni kilometri;
- završni grad;
- niz od osam simbola vozila ili statusa runde;
- bez otkrivanja samih odgovora;
- dugme za kopiranje;
- podrška za Viber, WhatsApp i društvene mreže kroz standardno deljenje gde je podržano.

Kartica treba da izgleda kao mala putna/kvizaška tabla, ne kao običan tekstualni paragraf.

---

# 11. Administracija i urednički sistem

Admin panel mora omogućiti:
- pregled pitanja po grupi, statusu, težini i datumu;
- pregled svih prihvaćenih odgovora;
- dodavanje, izmenu i povlačenje pitanja;
- proveru izvora;
- upravljanje alias-ima i isključenjima;
- pregled prijava nepriznatih odgovora;
- prihvatanje/odbijanje prijava;
- retroaktivnu korekciju rezultata sa audit log-om;
- otkrivanje duplikata;
- statistiku broja draft/review/approved/rejected/retired pitanja;
- pregled dnevnih setova i potrošenih pitanja;
- upozorenje kada ponestaje odobrenih pitanja.

Samo ovlašćeni administratori mogu da vide ključeve odgovora i menjaju sadržaj.

---

# 12. Tehnička arhitektura

Predviđeni stack:
- React + TypeScript + Vite;
- Supabase PostgreSQL i Auth;
- Vercel za hosting;
- server-side funkcije / RPC za rezervaciju pitanja, validaciju, bodovanje i upis rezultata.

## 12.1. Baza podataka

Potrebne logičke celine:
- questions;
- question_answers;
- answer_aliases;
- question_sources;
- daily_question_sets;
- daily_set_questions;
- players/profiles;
- games;
- game_questions;
- question_responses;
- answer_reports;
- score_adjustments;
- leagues;
- league_members;
- leaderboard snapshots;
- audit_logs;
- subscription entitlements (tek kada postoji naplata).

## 12.2. Bezbednost

- Ne slati skup tačnih odgovora browser-u pre odgovora igrača.
- Ne izlagati service-role ključ u klijentskom kodu.
- RLS politike za privatne podatke.
- Server proverava sve odgovore i obračun.
- RPC za atomsku rezervaciju dnevnog seta.
- Zaštita od race condition-a i duplog submit-a.
- Audit log za administrativne promene.
- Rate limit za prijave i pokušaje.
- Ne čuvati nepotrebne lične podatke.

## 12.3. Vercel

- Repo: `FotoBumbar/dokle-bre-unlimited`.
- Build: `npm run build`.
- Output: `dist`.
- Environment promenljive za Supabase moraju biti podešene u Vercel projektu.
- Service-role tajna ostaje samo server-side.
- Ne tvrditi da je aplikacija produkciono deploy-ovana dok se ne potvrde build, povezivanje domena i funkcionalan produkcioni test.

---

# 13. Kriterijumi prihvatanja — šta znači da je igra stvarno gotova

Igra nije gotova samo zato što se otvara početna stranica.

## Vizuelno
- [ ] Izgleda kao kvizaška/putna tabla u duhu „Dokle, bre?“.
- [ ] Mapa Srbije je geografski verna, čitljiva i centralna.
- [ ] Ruta, gradovi, kilometri i marker vozila rade.
- [ ] Osam rundi je prikazano kao tabla.
- [ ] Vozila, ikonice, tajmer, statusi i animacije su slikoviti.
- [ ] Mobilni prikaz je funkcionalan i čitljiv.

## Mehanika
- [ ] Osam pitanja, po dva iz svake grupe.
- [ ] Isti dnevni set za sve igrače.
- [ ] 25 sekundi po pitanju.
- [ ] Nepriznat odgovor omogućava novi pokušaj.
- [ ] Promašaj/istek daje 0 km.
- [ ] Retkost se računa iz stvarnih odgovora.
- [ ] Brzinski množilac je ispravan.
- [ ] Konačan rezultat i mapa se sinhronizuju.

## Sadržaj
- [ ] Svako pitanje ima više različitih tačnih pojmova.
- [ ] Odgovori imaju alias-e i normalizaciju.
- [ ] Izvori i kriterijumi su provereni.
- [ ] Duplikati se otkrivaju semantički, ne samo tekstualno.
- [ ] Zvanična pitanja se ne ponavljaju kroz dane.
- [ ] Broj odobrenih pitanja je stvarno izmeren.

## Backend i društvene funkcije
- [ ] Prijava radi.
- [ ] Dnevni pokušaj je jedinstven.
- [ ] Rang-lista je server-side.
- [ ] Lige rade sa pozivnim kodom.
- [ ] Prijava odgovora i admin korekcija rade.
- [ ] Anti-cheat sprečava duple i nevažeće rezultate.
- [ ] Vercel produkcioni deployment je potvrđen.

---

# 14. Redosled razvoja

1. Učvrstiti vizuelni sistem kvizaške/putne table i mapu Srbije.
2. Završiti kvalitetnu strukturu pitanja sa mnogo odgovora i alat za uredničku proveru.
3. Implementirati kompletan lokalni tok svih osam rundi.
4. Povezati Supabase: dnevni set, validaciju, retkost, rezultate i neponavljanje.
5. Implementirati profile, prijavu, rang-liste i lige.
6. Dodati prijave odgovora, admin panel i audit.
7. Dodati arhivu/pretplatničke pogodnosti tek kada osnovna igra radi.
8. Testirati mobilni prikaz, konkurentne partije, tajmer, ponoćni reset i bezbednost.
9. Povezati Vercel i tek nakon uspešnih testova proglasiti produkciju spremnom.

**Najvažniji prioritet:** napraviti autentičnu, slikovitu kvizašku tablu sa geografskom mapom Srbije i pravom multi-answer mehanikom. Ne praviti običan kviz, ne praviti generički dashboard i ne razvodnjavati četiri grupe.


---

# 15. Prošireni katalog kategorija

Četiri stalne grupe iz odeljka 3 ostaju nepromenjene. Njihov sadržaj se proširuje kroz veliki katalog tematskih celina — od geografije, istorije i sporta do IMDb Top 250 filmova i TV serija, brendova, marketinga, proizvoda, mode, parfimerije, tehnologije, video-igara, medija, arhitekture, gastronomije, obrazovanja, ekonomije i svakodnevnog života.

**Detaljan katalog od više od 250 predloženih tematskih celina i vertikala** nalazi se u [CATEGORY_TAXONOMY.md](./CATEGORY_TAXONOMY.md). To je urednička taksonomija, ne dodatna grupa u igri i ne tvrdnja da su sve te kategorije već ubačene u bazu ili potvrđene u originalnoj arhivi.

Posebna pravila:
- IMDb Top 250 filmova i IMDb Top 250 TV serija su odvojene kategorije; svako pitanje mora da navede datum/izdanje liste.
- Brendovi, proizvodi, kompanije, slogani i marketinške kampanje su punopravne teme, ne sporedan dodatak.
- Dinamične liste (sport, rangiranja, tržišni podaci, nagrade i aktuelni sastavi) moraju imati datum/sezonu i izvor.
- Kategorija se može pojaviti u bilo kojoj od četiri grupe prema svom kontekstu; tagovi ne menjaju osnovnu grupu.
- I dalje važi glavno pravilo: pitanje mora da podržava veliki broj različitih, proverljivih tačnih odgovora. Ne praviti trivijalna pitanja sa jednim rešenjem samo zato što kategorija postoji.
