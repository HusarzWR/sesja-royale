// Stable numeric IDs are part of saved campaigns.
window.Study=(()=>{
 const paths=[
  [["Strzelec wyborowy","Jeden szybki pocisk przebija szyk. Moc ×4,5."],["Skrzydło szturmowe","Utrzymuj ogień. Co trzecią kulę zastępuje wachlarz pięciu piór."]],
  [["Bateria impulsowa","Bez ładowania. Szybkie małe eksplozje."],["Superkondensator","Ładowanie 1,2 s. Wielki wybuch i druga fala po chwili."]],
  [["Piła tarczowa","Dwie wirujące ekierki osłaniają cię z bliska."],["Bilardysta","Ekierka przeskakuje między pięcioma celami, potem wraca."]],
  [["Segregator","Skupiona wiązka kartek przeszywa tłum z daleka."],["Dziekanat","Pełny krąg 16 kartek. Wleć między grupy."]],
  [["Palnik plazmowy","Długa, wąska struga przebija i podpala wrogów."],["Podpalacz","Krótki stożek zostawia płonące pola."]],
  [["Prąd stały","Prosta wiązka narasta przy ciągłym trafianiu w ten sam cel."],["Prąd przemienny","Trzy fale skaczą między wrogami i spowalniają ich."]]
 ]
 const style=r=>r.spec==null?-1:r.weapon*2+r.spec
 const gloves=["Szybkie proste","Ciężki cios z ogłuszeniem","Szerokie sierpowe","Cios odpychający","Płonące pięści","Cios spowalniający"]
 const stances=r=>r.bird===13?[
  ["Waga ciężka","Węższe uderzenia, +45% siły, dłuższa przerwa."],
  ["Młyn","Każdy cios trafia dookoła, −15% siły."]
 ]:paths[r.weapon]
 const punch=(r,scale=power(r))=>[12,37,22,25,14,18][r.weapon]*(r.spec===0?1.45:r.spec===1?.85:1)*scale
 const cost=r=>r.bird===13?[1,3,2,2,1,1][r.weapon]:[3,1,2,7,2,3,3,4,1,2,1,3][style(r)]??[1,5,4,3,1,2][r.weapon]
 const mass=r=>(r.breadCount||0)
 const guardDelay=r=>10/(1+.012*mass(r))
 const knockback=r=>.65*mass(r)
 const range=r=>r.bird===13?(96+mass(r)+5*gain(r.perks[9]))*(r.semester>=4?.5:1):[820,730,620,740,133,440,650,330,420,210,710,620][style(r)]??[730,700,360,330,186,680][r.weapon]
 const interval=r=>r.bird===13?[.25,.78,.47,.54,.33,.41][r.weapon]*(r.spec===0?1.22:1):[.66,.15,.38,1.8,.66,.62,.56,.73,.11,.26,.14,.56][style(r)]??[.18,1.13,.62,.61,.13,.44][r.weapon]
 const multiplier=r=>[4.5,.9,.42,1.4,.65,1.18,.88,.94,1.05,.72,.26,.67][style(r)]??1
 const rows=[
 [0,"Moc znamionowa","+30% obrażeń za poziom, do +240%"],
 [0,"Aerodynamika","Szybkość lotu od +12%"],
 [0,"Pole magnetyczne","Przyciąga zapasy z większej odległości"],
 [0,"Szybkostrzelność","+20% szybkostrzelności za poziom, do +160%"],
 [1,"Immunitet starosty","Tarcza odnawia się co 30 s bez obrażeń"],
 [0,"Pojemność kondensatora","Większy magazynek i zapas od +15"],
 [1,"Wydłużona sesja","+1 maks. ♥ i leczenie"],
 [1,"Młodszy rocznik","Gołąb wspiera ogniem"],
 [0,"Przerwa między zajęciami","Unik odnawia się szybciej, od −0,4 s"],
 [0,"Grubszy papier","Większe pociski"],
 [0,"Stypendium naukowe","Od +15% ECTS"],
 [1,"Podwójny strzał","Dwa równoległe pociski • drugi ma 60 / 75 / 90 / 105 / 120% mocy"],
 [1,"Prawo odbicia","Odbicia od brzegów areny"],
 [1,"Porażenie","50 / 65 / 80 / 90 / 100% szansy na 4 / 6 / 8 / 10 / 12 przeskoków i ogłuszenie"],
 [1,"Ładunek elektrostatyczny","Unik zostawia minę"],
 [1,"Recykling sprawozdań","Szansa odzyskania amunicji po trafieniu"],
 [1,"Rezonans","Fala co 10 / 8 / 6 / 4 / 2 salwy"],
 [1,"Poprawka","Raz na kampanię przeżyjesz cios z 1 ♥ i osłoną"],
 [1,"Bezwładność","Ciągły lot zwiększa moc"],
 [2,"Trzy fazy","Trzy kule blokują pociski i ranią wrogów"],
 [2,"Ksero sprawozdania","Co 5 s kopia powtarza ostrzał"],
 [2,"Transformator","Nadmiar chleba leczy co 2 paczki, potem co paczkę. Na III leczy 2 ♥"],
 [2,"Termodynamika stosowana","Rosnąca moc, przegrzanie blokuje broń na 3 s"],
 [2,"Całka oznaczona","Obrysuj przeciwnika zamkniętą pętlą"],
 [2,"Godziny rektorskie","Po stracie ♥ świat zwalnia na 4 / 6 / 8 s"],
 [2,"Gwiazda–trójkąt","Co 4 s zamiana skupienia i wachlarza"],
 [3,"Notatki Askirki","Samonaprowadzanie, −20% prędkości pocisków"],
 [3,"Silnik Gagana","Ognisty ślad i wybuch uniku. Zbieraj lód"],
 [3,"Berło Skibki","Wir pochłania pociski, −25% szybkości lotu"],
 [3,"Licencja SOLIDWORKS","Dwie wieżyczki korzystają z magazynka"],
 [3,"Umowa z Angielką","Podwójna moc. Co 20 s złap zadanie lub strać ♥"],
 [3,"Pieczęć Rektora","Raz na kampanię pełne odrodzenie za wszystkie wolne ECTS"],
 [3,"Papier milimetrowy Zaręby","Siatka zatrzymuje pociski. Bez uniku"],
 [1,"Chleb pełnoziarnisty","Dodatkowe 3 / 6 / 9 / 12 / 15 jednostek amunicji"],
 [1,"Koło naukowe","Więcej XP za specjalistów"],
 [1,"Okno dziekańskie","Dłuższa osłona po trafieniu"],
 [2,"Przebicie","Pociski przeszywają dodatkowe cele"],
 [2,"Radiator","Szybsze chłodzenie i niższa temperatura"],
 [2,"Ostatni termin","Większa moc przy jednym sercu"],
 [1,"Zasilanie awaryjne","Szybsza awaryjna dostawa amunicji"],
  [2,"Potrójny strzał","Dwa boczne pociski po 50 / 70 / 90% mocy"],
  [1,"Przesterowanie","+35 / 45 / 55 / 65 / 75% szybkostrzelności"],
  [2,"Karabin maszynowy","+100 / 125 / 150% tempa, −15% obrażeń pocisku"],
  [1,"Rykoszet","Pocisk skacze na 2–6 kolejnych celów"],
  [2,"Odłamki","Pierwsze trafienie rozrzuca 3 odłamki o mocy 22 / 32 / 42%"],
  [2,"Implozja","Pokonany wróg wciąga tłum z promienia 125 / 185 / 245 px"],
  [1,"Strzał wsteczny","Pocisk za plecy o mocy 50 / 70 / 90 / 110 / 130%"],
  [3,"Prawo Kirchhoffa","Trafienie rozdziela pocisk na dwa • 3 generacje po 38% mocy"],
  [0,"Piekarnia","Od +50% szansy na chleb po pokonaniu wroga"],
  [1,"Chleb wybuchowy","Chleb wybucha wokół ciebie • zasięg 125–225 px"],
  [1,"Okruszki","20–60% szansy na drobny zapas amunicji"],
  [2,"Chleb święcony","Co 5 / 4 / 3 bochenki odzyskujesz ♥"],
  [2,"Nietolerancja glutenu","Podniesienie chleba odrzuca tłum o 85 / 135 / 185 px"],
  [2,"Chleb balistyczny","Chleb wystrzeliwuje 16 pocisków o mocy 45 / 65 / 85%"],
  [3,"Rozmnożenie chleba","25% szansy na dwie dodatkowe porcje z pierwotnego bochenka"],
  [1,"Kolczuga z rezystorów","Kontakt raz na sekundę razi wroga za 15–55 obrażeń"],
  [1,"Wyłącznik różnicowoprądowy","Automatycznie czyści pobliskie pociski co 20 / 17 / 14 / 11 / 8 s"],
  [1,"Podwójny unik","Drugi niezależny unik • jego odnowienie szybsze o 0 / 15 / 30 / 45 / 60%"],
  [1,"Dopalacz","Po uniku szybkostrzelność +50% na 1,5–3,5 s"],
  [2,"Klatka Faradaya","Co 12 s kopuła zatrzymuje pociski na 2 / 3 / 4 s"],
  [1,"Hamowanie odzyskowe","Po 5 / 4 / 3 / 2 / 1 zwrotach zyskujesz jednorazową tarczę"],
  [2,"Awaryjne lądowanie","Przy 1 ♥ pobliscy przeciwnicy i pociski zwalniają o 40 / 60 / 80%"]
 ]
 const combos=[
  [2,13,"Pole indukcyjne • większy zasięg zwarcia"],[1,8,"Szybki start • unik −0,3 s"],
  [3,37,"Chłodzenie cieczą • szybsze chłodzenie"],[5,33,"Spiżarnia • chleb +5"],
  [7,20,"Praca grupowa • szybszy pomocnik"],[16,19,"Rezonator • większa fala"],
  [4,35,"Starosta • tarcza po 20 s"],[14,27,"Zapłon • większy wybuch min"],
  [9,36,"Wiertło • +1 przebicie"],[18,28,"Prąd wstępujący • szybszy lot"],
  [23,26,"Stokes • wydłużona ścieżka"],[15,39,"Odzysk • rezerwa +4"]
 ]
 const active=r=>combos.filter(([a,b])=>r.perks[a]&&r.perks[b]).map(v=>v[2])
 const labels=["Zwykła","Rzadka","Epicka","Legendarna"]
 const penalties=["Inflacja • ceny +25%","Brak stypendium • ECTS −20%","Obecność • więcej wrogów","Regulamin • HP bossów +25%","7:15 • unik +1 s","Cięcia • mniej amunicji","Magisterka • szybsze pociski","Praca dyplomowa • mniejsze leczenie z dostaw","Ciężki plecak • lot −10%","Krótkie spięcie • mniejszy magazynek"]
 const needs=[11,2,12,20,22,16],names=["Karabin Gaussa","Generator osobliwości","Nieskończona geometria","Lawina dokumentacji","Reaktor butrymski","Generator fal stojących"]
 const tier=i=>rows[i][0],limit=(r,t)=>[Infinity,8,6,4][t]
 const max=(r,i)=>[8,5,3,1][tier(i)]
 const owned=(r,t)=>rows.map((_,i)=>i).filter(i=>r.perks[i]&&(t==null||tier(i)===t))
 const replace=(r,i)=>!r.perks[i]&&owned(r,tier(i)).length>=limit(r,tier(i))
 const evolved=r=>r.level===5&&!!r.perks[needs[r.weapon]]
 const boxingTips={
  9:"Większy zasięg pięści",11:"Drugi cios • +18% siły na poziom",12:"Odbicie • uderzenie w ziemię niszczy pobliskie pociski",
  20:"Co 5 s kopia wzmacnia uderzenia o 40%",25:"Co 4 s zamiana siły i szerokiego zamachu",40:"Szerszy zamach"
 }
 const details={
  0:n=>"Obrażenia +"+30*n+"%",
  1:n=>"Prędkość lotu +"+Math.round(12*gain(n))+"%",
  2:n=>"Przyciąganie z "+Math.round(35+80*gain(n))+" px",
  3:n=>"Szybkostrzelność +"+20*n+"%",
  4:n=>"Tarcze: "+n+" • regeneracja co 30 s bez obrażeń",
  5:n=>"Pojemność +"+Math.round(15*gain(n)),
  6:n=>"Maks. HP +"+n+" • leczy 1 ♥ przy ulepszeniu",
  8:n=>"Odnowienie uniku −"+Number((.4*gain(n)).toFixed(2))+" s",
  10:n=>"ECTS +"+Number((15*gain(n)).toFixed(1))+"%",
  11:n=>"Drugi pocisk z "+(45+15*n)+"% mocy",
  13:n=>[0,50,65,80,90,100][n]+"% szansy na ogłuszenie • przeskoki: "+(2+2*n),
  15:n=>7*n+"% szansy na odzyskanie amunicji po trafieniu",
  16:n=>"Salwy potrzebne do wywołania fali: "+(12-2*n),
  20:n=>"Co 5 s kopia strzela z "+40*n+"% mocy",
  21:n=>["","2 nadmiarowe chleby leczą 1 ♥","Nadmiarowy chleb leczy 1 ♥","Nadmiarowy chleb leczy 2 ♥"][n],
  33:n=>"Chleb daje dodatkowo "+3*n+" amunicji",
  35:n=>"Osłona po trafieniu +"+Number((.35*n).toFixed(2))+" s",
  39:n=>"Czas do zapasowej amunicji −"+Number((.4*n).toFixed(1))+" s",
  40:n=>"Dwa boczne pociski po "+(30+20*n)+"% mocy",
  41:n=>"Szybkostrzelność +"+(25+10*n)+"%",
  42:n=>"Tempo +"+(75+25*n)+"% • obrażenia pocisku −15%",
  43:n=>"Dodatkowe cele rykoszetu: "+(1+n),
  46:n=>"Pocisk za plecy o mocy "+(30+20*n)+"%"
 }
 const effect=(r,i,n=r.perks[i]+1)=>r.bird===13&&boxingTips[i]||details[i]?.(n)||rows[i][2]
 function eligible(r){
  if(r.bird===13)return []
  return rows.map((_,i)=>i).filter(i=>r.perks[i]<max(r,i)&&
   !(r.bird===11&&[4,56,59,60].includes(i))&&
   !(r.bird===10&&[21,33,48,49,50,51,52,53,54].includes(i))&&
   !([10,11,13,15,16,19,21].includes(r.bird)&&i===32)&&
   !(r.mode===3&&[17,31].includes(i))&&!(i===17&&r.pop)&&!(i===31&&r.seal)&&
   !(r.risks.includes(2)&&[5,15,33,39,50].includes(i))&&
   !(r.perks[32]&&[8,14,57,58].includes(i)))
 }
 function draw(r,count,epic=false){
  const pool=eligible(r),out=[]
  while(pool.length&&out.length<count){
   const v=Math.random()*100,bonus=Math.min(10,(r.semester-1)*1.5),t=epic&&!out.length?2:v<55-bonus?0:v<85-bonus/2?1:v<97-bonus/5?2:3
   const subset=pool.filter(i=>tier(i)===t),a=subset.length?subset:pool
   const i=a[Math.floor(Math.random()*a.length)]
   out.push(i);pool.splice(pool.indexOf(i),1)
  }
  return out
 }
 function upgrade(r,i,drop){
  if(!eligible(r).includes(i))return false
  if(replace(r,i)){
   if(!owned(r,tier(i)).includes(drop))return false
   remove(r,drop)
  }
  const cap=ammo(r)
  r.perks[i]++
  if(i===6){r.max++;r.hp++}
  if(r.live){
   if(i===4){r.live.shield++;r.live.protect=r.live.t+30}
   if(i===5){r.live.maxAmmo=ammo(r);r.live.ammo+=ammo(r)-cap}
  }
  return true
 }
 function remove(r,i){
  if(i===6){r.max=Math.max(1,r.max-r.perks[i]);r.hp=Math.min(r.hp,r.max)}
  r.perks[i]=0
  if(r.live){
   if(i===4)r.live.shield=0
   r.live.maxAmmo=ammo(r);r.live.ammo=Math.min(r.live.maxAmmo,r.live.ammo)
   if(i===60)r.live.brake=false
   if(i===30)delete r.live.task
   if(i===23)r.live.path=[]
   if(i===22)r.live.temp=0
   if(i===27)r.live.heat=0
  }
 }
 const gain=n=>[0,1,1.9,2.7,3.4,4,4.5,5,5.5][n]||0
 // Permanent training is a snapshot for one flight, independent of card slots.
 const bonus=(r,i)=>1+.05*(r.trainingStats?.[i]||0)
 const recipe=(r,i)=>r.bird===11&&!!r.recipes?.includes(i)
 const reload=r=>(recipe(r,1)?.5:1)*(2.4-.4*r.perks[39])*.95**(r.trainingStats?.[2]||0)
 const ammo=r=>Math.round(bonus(r,3)*(36+15*gain(r.perks[5])+(r.bird===13?mass(r):0))*(r.pen.includes(9)?.8:1))
 const birds=[
  ["Zięba-Zaręba","Domyślna • bez specjalnej mocy i bez kar","#c27239","#ffe5a0"],
  // IDs 1–6 are reserved for continuing campaigns started before 7.3.
  ["Jastrząb","Łowca • +30% siły, −1 ♥","#a34827","#ffc972"],
  ["Sowa","Badaczka • +25% XP z walki","#694370","#ffc455"],
  ["Pingwin","Pancerny • +2 ♥, −18% prędkości","#182639","#9fe6ff"],
  ["Kurczak","Debiutant • od −15% siły do +45%, co semestr +10 p.p.","#ffc549","#fff198"],
  ["Feniks","Raz na lot odradza się z 1 ♥","#f63b21","#ffbf36"],
  ["Zięba archiwalna","Precyzja • 12% szansy na krytyk","#ce6332","#ffe9bb"],
  ["pieKaczka","Unik liczy się jako chleb. Co 50 bochenków +1 maks. ♥.","#148670","#ffc562","Władca glutenu","Świeżutkie!","Wyczerpano wydziałowe rezerwy mąki."],
  ["Czajka","Po 4 s bezruchu w walce spisujesz z neta. Ruch daje premię obrażeń na 10 s. Pełny pasek daje +1 maks. ♥. Seria 15 eliminacji daje ∞ amunicji na 4 s.","#146244","#b1ff5b","Challenger","Jeszcze jeden mecz i idę się uczyć.","Nieobecność na egzaminie. Trwał mecz rankingowy."],
  ["iGołąb Pro Max","Dostarczaj paczki w 5 s za 45 ECTS. Sklep ×2. Kupuj zapasowe życia i Apple Pet.","#375493","#d4e9ff","Ultra 1 TB","Próba doręczenia nie powiodła się.","Decyzję o skreśleniu awizowano dwukrotnie."],
  ["Organiczny Wróbel","Po 2,5 s bezruchu organy uzupełniają amunicję i spowalniają wrogów oraz pociski. Unik po 30 duszach uruchamia Requiem.","#91553b","#90ffe2","Organista dusz","Muszę już wyjeżdżać, bo jutro mam na ósmą.","Pociąg do wiedzy odjechał z innego peronu."],
  ["Kura Burzowa","Danie (E) przebija tarcze. Co 25 składników +1 maks. ♥. Zaręba odblokowuje przepisy. Podziel się z ptakiem z Ełku. Bez tarcz.","#da5830","#ffd461","Szefowa burzy","Ile porcji na ten semestr?","Zamiast sprawozdania oddano przepis na lasagne."],
  ["Dzięcioł Heavy Metal","Każdy koncert daje +5% obrażeń do końca lotu i uzupełnia amunicję. Od IV semestru 25% szans na bis.","#454059","#ff4170","Władca przesteru","Raz, dwa, trzy, cztery!","Przekroczono limit hałasu na egzaminie pisemnym."],
  ["Kiwiceps","Od IV semestru połowa zasięgu. Każdy chleb wzmacnia pięści, tempo, zasięg, odrzut, zapas, gardę i unik bez limitu. Bez kart i XP. Zadanie trwa 50 s, przerwa 30 s. Dobra odpowiedź +1 maks. ♥, błąd lub brak −2. Unik daje krytyk.","#96522b","#e7ae68","Absolutna masa","Jeszcze jedno powtórzenie!","Frekwencja 100%. Niestety na siłowni."],
  ["Maskonur TDI","Driftuj w turbo przez 7 s. +20% wrogów. Spaliny parzą. Każdy Zaręba podkręca silnik. Ryby dają premie.","#223444","#ff8036","Władca fiordów","Na zimnym też można!","Zamontowano turbinę w maszynie do filetowania."],
  ["Szpaczka","Unik oczarowuje trafionych. Zaręba ma 20% szans na kapitulację przed III fazą. Manicure i tablet dają premie.","#ce4988","#ffc4ed","Królowa zaliczeń","To aplikacja edukacyjna!","847 poziomów. Ani jednego w sylabusie."],
  ["Kruk Narrator","Uniki stawiają matrioszki. Otocz cel czterema, by razić go przez 6 s. Odnowienie 12 s. Echo co 5 ataków. +20% wrogów.","#453d75","#dfbc69","Głos matrioszki","W Rosji to egzamin zdaje ciebie.","Komisja znalazła w indeksie drugi, mniejszy indeks."],
  ["Głuptak","Bliskie uniki i trafienia wywołują anomalie. 20% szans na zignorowanie ciosu. Co 2005 XP pełne zapasy, fala i +5% obrażeń.","#8e624e","#91e1ff","Paradoks czasu","A my dzisiaj mamy zajęcia?","Na pytanie o rok studiów padła odpowiedź 2005."],
  ["Prof. Orzeł","Zbieraj części. Projektuj maszyny przed etapem, rozstawiaj unikiem. Co semestr wybierz aktualizację. Cztery karty do wyboru przy awansie.","#39465b","#ffd762","Architekt sesji","Dobra, sprawdźmy, czy działa.","Po weryfikacji przeniesiono do kadry naukowej."],
  ["Gołąb Chlorowy","Nurkuj w kałużach. Pierwszy paw pomaga w walce, każdy kolejny daje +1 maks. ♥. Przy śmiertelnym trafieniu paw oddaje życie i odnawia całe HP. Na Doktoracie nie wskrzesza.","#427bb0","#70ffff","Mistrz czystej wody","Kto tu wpuścił kominiarza na basen?","Zalano kotłownię podczas próby mycia kampusu."],
  ["Gawron Naśladowca","Zaręba daje +3 maks. ♥ i +5 pkt proc. krytyka. Maski pokonanych bossów. Wiry Skibki kasują pociski obu stron i przyspieszają. Miecze Zaręby zatrzymują wrogów.","#335064","#88f5cb","Rada wydziału","Dziś ja prowadzę zajęcia.","Nieobecność na ćwiczeniach. Prowadzenie 147 godzin wykładów."],
  ["Pomurnik Autostopowicz","Unik rzuca linę. Podwózka 5 s z ∞ amunicji, potem 25 s przerwy. Każdy boss daje +5% prędkości i siły liny. Po 6 unik krótszy o 0,5 s.","#703241","#ff7250","Zdobywca szczytów","Dokąd jedziemy?","Ostatni kontakt ze stacji benzynowej na Kaukazie."]
 ]
 const roster=[0,...birds.map((_,i)=>i).slice(8),7]
 const crit=r=>r.bird===6?.12:.05+.05*(r.ravenWins||0)
 const speed=r=>(r.bird===13?.9:r.bird===21?.85+.05*r.bosses:1)*(r.bird===3?.82:1)*220*(1+.12*gain(r.perks[1]))*(r.perks[28]?(r.perks[18]?.92:.75):1)*(r.risks.includes(1)?1.7:1)*(r.pen.includes(8)?.90:1)
 const rate=r=>(recipe(r,3)?1.35:1)*bonus(r,1)*(r.bird===11?.8:r.bird===13?.83+.018*mass(r):1)*(1+.20*r.perks[3]+(r.perks[41]?.25+.1*r.perks[41]:0))*(r.perks[42]?1.75+.25*r.perks[42]:1)
 const power=r=>bonus(r,0)*(r.bird===13?.65+.045*mass(r):1)*(r.bird===1?1.30:r.bird===4?Math.min(1.45,.85+.1*(r.semester-1)):1)*(r.perks[42]?.85:1)*(1+.30*r.perks[0])*(1+.22*(r.level-1))*(r.perks[30]?2:1)*(r.risks.includes(2)?.75:1)*(r.risks.includes(0)?2:1)*(r.risks.includes(3)?.8:1)*(r.hp===1?1+.35*r.perks[38]:1)*(evolved(r)?1.35:1)
 const dash=r=>r.bird===13?3/(1+.009*mass(r)):Math.max(.45,3-(r.bird===21&&r.bosses>=6?.5:0)-.4*gain(r.perks[8])-(r.perks[1]&&r.perks[8]?.3:0)+(r.pen.includes(4)?1:0))
 function migrate(r){
  if(!r)return
  if(!r.version&&r.perks.length===8){
   if((r.live&&r.tab!=="death")||r.tab==="draft"){delete r.live;delete r.backup;r.tab="ready";r.migrated=true}
   if(r.tab==="shop"){r.tab="ready";delete r.bag}
   if(r.tab==="death"){delete r.backup;delete r.live;r.migrated=true}
   r.nextXP=18+7*r.semester;r.route=window.Term.pick([0,1,2,3,4,5,6,7],3);r.eventStage=1;r.stageLoss=r.loss;
   r.max=Math.max(1,r.max-Math.max(0,r.perks[6]-3));r.hp=Math.min(r.hp,r.max)
   r.perks=rows.map((_,i)=>Math.min(max(r,i),r.perks[i]||0))
   }
  while(r.perks.length<rows.length)r.perks.push(0)
  r.version=7
  if(r.bird===13&&!r.brawler){
   r.brawler=true
   if(r.mode!==3){r.max+=3;if(r.hp>0)r.hp+=3}
   if(r.live?.flock){delete r.live.flock.bench;r.live.flock.until=0}
  }
  r.bird??=0;r.pen??=[];r.total??=r.kills||0;r.xp??=0;r.adv??=0;r.lastUp??=-30;r.nextXP??=20;r.fraction??=0
  return r
 }
 function money(r,v){
  r.fraction+=v*(r.bird===15&&r.goldNails?1.5:1)*(1+.15*gain(r.perks[10]))*(r.pen.includes(1)?.8:1)
  const n=Math.floor(r.fraction);r.fraction-=n;r.ects+=n;r.cash+=n
 }
 function gainXP(r,xp){
  if(r.bird!==13)r.xp+=xp
  if(r.bird===17)r.yearXP=(r.yearXP||0)+xp
 }
 function award(r,a){
  const boss=a.boss>=0,heavy=a.k>=12,medium=[0,2,3].includes(a.k)
  r.total++;r.kills++
  const xp=boss?30:heavy?6:medium?2+r.perks[34]:1
  gainXP(r,xp)
  if(r.bird===2){const carry=(r.studyXP||0)+xp;r.xp+=Math.floor(carry/4);r.studyXP=carry%4}
  const balance=r.ects
  const factor=r.bird===20?.85:1
  if(boss)money(r,a.k===10?20:10)
  else if(r.mobCash>=34)return
  else if(heavy)money(r,factor*(a.k===15?3+Math.floor(Math.random()*3):1+Math.floor(Math.random()*2)))
  else if(Math.random()<(medium?.15:.05))money(r,factor)
  if(!boss)r.mobCash=(r.mobCash||0)+r.ects-balance
 }
 function due(r){
  return r.bird!==13&&r.adv<([6,5,4,3,3,2][r.semester-1]||2)&&r.xp>=r.nextXP&&r.seconds-r.lastUp>=30
 }
 function level(r){
  r.adv++;r.lastUp=r.seconds;r.xp-=r.nextXP;r.nextXP+=6+3*r.semester
 }
 const prices=[[8,10,12,15,18,21,25],[15,20,25,30,36,43,50],[30,40,50,60,73,86,100],[55,70,90,110,130,155,180],[100,130,165,200,240,285,330],[60,80,100,120,145,170,200],[5,8,11,15,18,22,25]]
 const price=(r,k)=>Math.ceil((r.bird===9?2:1)*prices[k][Math.min(6,r.semester-1)]*(1+Math.max(0,r.semester-7)*.07)*(r.pen.includes(0)?1.25:1))
 const machines=["Wieżyczka","Cewka Tesli","Generator ochronny","Reaktor","Dron","Akcelerator"]
 const cookbook=["Marchewka +60% obrażeń","Rezerwa amunicji 2× szybciej","Serce co 15 składników","Szybkostrzelność +35%","Termomix • składnik co 4 s"]
 return {machines,cookbook,gainXP,recipe,guardDelay,knockback,bonus,reload,effect,gloves,stances,punch,roster,birds,crit,paths,style,cost,range,interval,multiplier,active,rows,labels,penalties,needs,names,tier,limit,max,owned,replace,evolved,eligible,draw,upgrade,remove,gain,ammo,speed,rate,power,dash,migrate,money,award,due,level,price}
})()
