import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Clock3, Flag, Flame, Gauge, MapPin, RotateCcw, ShieldCheck, Trophy, Zap } from "lucide-react";

type Question = { category: string; rarity: number; prompt: string; answers: string[]; note: string };
const questions: Question[] = [
 {category:"Srbija",rarity:2,prompt:"Koji je grad poznat po Feliks Romulijani, carskoj palati na UNESCO listi?",answers:["zajecar","zaječar"],note:"Feliks Romulijana nalazi se kod Zaječara."},
 {category:"Opšte",rarity:3,prompt:"Koji je hemijski element čiji je simbol W?",answers:["volfram","tungsten"],note:"Hemijski simbol W potiče od naziva wolfram."},
 {category:"Kviz",rarity:4,prompt:"Kako se zove roman Ive Andrića koji počinje slovom N i prati život oko mosta u Višegradu?",answers:["na drini cuprija","na drini ćuprija"],note:"Roman Na Drini ćuprija objavljen je 1945. godine."},
 {category:"Razigrano",rarity:5,prompt:"Kako se u srpskom jeziku zove stara mera za dužinu od približno 0,78 metara?",answers:["arsin","aršin"],note:"Aršin je istorijska mera za dužinu."},
 {category:"Srbija",rarity:3,prompt:"Koja reka protiče kroz Užice?",answers:["djetinja","đetinja"],note:"Đetinja protiče kroz Užice."},
 {category:"Opšte",rarity:4,prompt:"Koji je glavni grad Botsvane?",answers:["gaborone"],note:"Gaborone je glavni grad Botsvane."},
 {category:"Kviz",rarity:5,prompt:"Koji britanski bend je objavio album The Dark Side of the Moon?",answers:["pink floyd","pinkfloyd"],note:"The Dark Side of the Moon je album grupe Pink Floyd."},
 {category:"Razigrano",rarity:6,prompt:"Koji turcizam označava malu, ukrašenu kutiju za nakit i počinje slovom Ć?",answers:["ceker","ćeker"],note:"Ćeker je regionalna reč; prihvata se kao zanimljiv jezički odgovor."}
];
const fleet = [
 {name:"Student / pešice",km:12,mark:"🚶"},{name:"Bicikl",km:30,mark:"🚲"},{name:"Srbijavoz",km:54,mark:"🚆"},{name:"Lasta",km:84,mark:"🚌"},{name:"Yugo",km:120,mark:"🚗"},{name:"Air Serbia",km:150,mark:"✈️"},{name:"Mitrovićev helikopter",km:220,mark:"🚁"}
];
const vehicleForRarity = (rarity:number) => fleet[Math.max(0,Math.min(fleet.length-1,rarity-1))];
const routeStops = [
 {name:"Subotica",km:0,lat:46.100,lon:19.665,note:"Početak puta — Gradska kuća"},
 {name:"Sombor",km:55,lat:45.774,lon:19.112,note:"Zeleni grad, fijakeri i salaši"},
 {name:"Novi Sad",km:150,lat:45.267,lon:19.833,note:"Petrovaradinska tvrđava"},
 {name:"Zrenjanin",km:195,lat:45.381,lon:20.389,note:"Banat i Begej"},
 {name:"Beograd",km:265,lat:44.817,lon:20.457,note:"Ušće Save i Dunava"},
 {name:"Šabac",km:345,lat:44.756,lon:19.694,note:"Mačva i Sava"},
 {name:"Valjevo",km:410,lat:44.272,lon:19.890,note:"Tešnjar i Kolubara"},
 {name:"Užice",km:485,lat:43.856,lon:19.841,note:"Đetinja i stari grad"},
 {name:"Čačak",km:545,lat:43.891,lon:20.350,note:"Ovčar i Kablar"},
 {name:"Kraljevo",km:580,lat:43.724,lon:20.687,note:"Manastir Žiča"},
 {name:"Kragujevac",km:630,lat:44.012,lon:20.911,note:"Šumadija"},
 {name:"Zaječar",km:780,lat:43.904,lon:22.264,note:"Feliks Romulijana"},
 {name:"Niš",km:865,lat:43.321,lon:21.896,note:"Niška tvrđava i Nišava"},
 {name:"Pirot",km:930,lat:43.153,lon:22.586,note:"Pirotski ćilim i kačkavalj"},
 {name:"Leskovac",km:1015,lat:42.998,lon:21.946,note:"Roštilj na jugu Srbije"},
 {name:"Vranje",km:1200,lat:42.551,lon:21.900,note:"Cilj puta"}
];
const normalize = (input:string) => {
 const map:Record<string,string> = {а:"a",б:"b",в:"v",г:"g",д:"d",ђ:"dj",е:"e",ж:"z",з:"z",и:"i",ј:"j",к:"k",л:"l",љ:"lj",м:"m",н:"n",њ:"nj",о:"o",п:"p",р:"r",с:"s",т:"t",ћ:"c",у:"u",ф:"f",х:"h",ц:"c",ч:"c",џ:"dz",ш:"s"};
 return Array.from(input.toLocaleLowerCase("sr-RS").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"")).map(char=>map[char]??char).join("").replace(/đ/g,"dj").replace(/[^a-z0-9]/g,"");
};
function App() {
 const [name,setName] = useState("");
 const [started,setStarted] = useState(false);
 const [index,setIndex] = useState(0);
 const [answer,setAnswer] = useState("");
 const [seconds,setSeconds] = useState(25);
 const [score,setScore] = useState(0);
 const [distance,setDistance] = useState(0);
 const [done,setDone] = useState(false);
 const [results,setResults] = useState<{ok:boolean;points:number}[]>([]);
 const [feedback,setFeedback] = useState<{ok:boolean;timedOut:boolean;expected:string;note:string}|null>(null);
 const [attemptError,setAttemptError] = useState("");

 const current = questions[index];
 const vehicle = vehicleForRarity(Math.max(1,results.length ? (questions[Math.max(0,index-1)]?.rarity ?? 1) : 1));
 const station = useMemo(()=>[...routeStops].reverse().find(stop=>distance>=stop.km) ?? routeStops[0],[distance]);
 const nextStation = useMemo(()=>routeStops.find(stop=>stop.km>distance) ?? null,[distance]);
 const routeProgress = Math.min(100,Math.round(distance/1200*100));
 useEffect(()=>{
  if(!started || done || feedback) return;
  const timer=window.setInterval(()=>setSeconds(s=>s>0?s-1:0),1000);
  return ()=>window.clearInterval(timer);
 },[started,done,index,feedback]);
 useEffect(()=>{
  if(started && !done && !feedback && seconds===0) submit(true);
 },[seconds,started,done,feedback]);
 function submit(timeout=false) {
  if(done || feedback) return;
  const ok=!timeout && current.answers.some(a=>normalize(a)===normalize(answer.trim()));
  if(!ok && !timeout){setAttemptError("Odgovor nije prepoznat. Pokušaj ponovo dok traje vreme.");setAnswer("");return;}
  const elapsed=25-seconds;
  const speedMultiplier=elapsed<=5?1.3:elapsed<=12?1.15:elapsed<=20?1:0.9;
  const earnedVehicle = vehicleForRarity(current.rarity);
  const points=ok ? Math.round(earnedVehicle.km*speedMultiplier) : 0;
  setScore(s=>s+points); setDistance(d=>d+(ok?Math.round(earnedVehicle.km*speedMultiplier):0));
  setResults(r=>[...r,{ok,points}]);
  setAttemptError("");
  setFeedback({ok,timedOut:timeout,expected:current.answers[0],note:current.note});
 }
 function nextQuestion(){
  if(index===7){setDone(true);setFeedback(null);return;}
  setIndex(i=>i+1);setSeconds(25);setAnswer("");setFeedback(null);setAttemptError("");
 }
 function restart(){setStarted(false);setIndex(0);setAnswer("");setSeconds(25);setScore(0);setDistance(0);setDone(false);setResults([]);setFeedback(null);setAttemptError("");}
 return <main className="shell">
  <header className="topbar"><a className="brand" href="#"><span className="brand-mark">DB</span><span>DOKLE, BRE?<small>UNLIMITED 🇷🇸</small></span></a><div className="top-meta"><span><span className="live-dot"/> BESKONAČNA IGRA</span><span>SRBIJA • 1.200 KM</span></div></header>
  <section className="hero"><div className="eyebrow"><span/> ZNANJE JE TVOJE GORIVO</div><h1>Dokle <em>bre?</em></h1><p>Od Subotice do Vranja, kroz znanje, Srbiju i domaći internet humor.</p><div className="route"><div><MapPin size={18}/><b>SUBOTICA</b></div><div className="route-line"><span/><span/><span/><span/><span/></div><div><Flag size={18}/><b>VRANJE</b></div><strong>1.200 KM</strong></div></section>
  {!started ? <section className="start-card"><div className="section-kicker">TVOJA AVANTURA POČINJE OVDE</div><h2>Koliko daleko možeš da stigneš?</h2><p>Osam pitanja. 25 sekundi po pitanju. U svakoj od četiri grupe dobijaš po dva pitanja. Ređi odgovori i brzina donose više kilometara. Nema života, čekanja ni dnevnih limita.</p><label htmlFor="player">KAKO DA TE ZOVEMO?</label><input id="player" value={name} onChange={e=>setName(e.target.value)} placeholder="Unesi nadimak..." maxLength={20}/><button className="primary" disabled={!name.trim()} onClick={()=>setStarted(true)}>KRENI NA PUT <ArrowRight size={18}/></button><div className="promise"><ShieldCheck size={16}/> Neograničen broj partija <span>•</span> Bez plaćanja</div></section>
  : done ? <section className="start-card result-card"><div className="result-icon"><Trophy size={32}/></div><div className="section-kicker">KRAJ OVE VOŽNJE</div><h2>Svaka čast, {name}!</h2><div className="result-stats"><div><strong>{score.toLocaleString("sr-RS")}</strong><small>POENA</small></div><div><strong>{distance}</strong><small>PREĐENI KM</small></div><div><strong>{results.filter(r=>r.ok).length}/8</strong><small>TAČNIH ODGOVORA</small></div></div><p className="vehicle-result">{vehicle.mark} Tvoje prevozno sredstvo: <b>{vehicle.name}</b></p><button className="primary" onClick={restart}><RotateCcw size={17}/> IGRAJ PONOVO</button></section>
  : <section className="game-layout"><div className="game-main"><div className="game-head"><span>PARTIJA U TOKU</span><span>PITANJE {index+1} / 8</span></div><div className="progress"><span style={{width:`${(index/8)*100}%`}}/></div><div className="question-card"><div className="question-meta"><span>{current.category.toUpperCase()}</span><span>RETKOST {"★".repeat(current.rarity)}</span></div><h2>{current.prompt}</h2>{feedback ? <div className={`answer-feedback ${feedback.ok?"correct":"incorrect"}`}><strong>{feedback.ok?"TAČAN ODGOVOR!":feedback.timedOut?"VREME JE ISTEKLO":"OVAJ PUT NIJE TAČNO"}</strong><p>{feedback.ok?"Osvojio/la si poene. ": `Tačan odgovor: ${feedback.expected}. `}{feedback.note}</p><button className="primary" onClick={nextQuestion}>{index===7?"POGLEDAJ REZULTAT":"SLEDEĆE PITANJE"} <ArrowRight size={18}/></button></div> : <><label htmlFor="answer">TVOJ ODGOVOR</label>{attemptError&&<p className="attempt-error" role="status">{attemptError}</p>}<input id="answer" autoFocus value={answer} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()} placeholder="Upiši odgovor..." /><button className="primary" onClick={()=>submit()} disabled={!answer.trim()}>POTVRDI ODGOVOR <ArrowRight size={18}/></button></>}<div className="question-foot"><span><Zap size={15}/> Brzina donosi bonus kilometre</span><span>{current.rarity===3?"RETKO PITANJE":"RETKOST ODGOVORA"}</span></div></div></div><aside className="game-side"><div className="timer"><Clock3 size={17}/><strong>00:{String(seconds).padStart(2,"0")}</strong><small>VREME</small></div><div className="side-stat"><span><Gauge size={16}/> REZULTAT</span><b>{score.toLocaleString("sr-RS")} <small>PTS</small></b></div><div className="side-stat"><span><MapPin size={16}/> PREĐENO</span><b>{distance} <small>KM</small></b></div><div className="vehicle-box"><span>TRENUTNO VOZILO</span><div>{vehicle.mark}</div><b>{vehicle.name}</b><small>{vehicle.km} KM prag</small></div><div className="route-progress"><div className="route-progress-head"><span><MapPin size={14}/> TRENUTNO NA RUTI</span><b>{routeProgress}%</b></div><strong>{station.name}</strong><small>{station.note}</small><div className="route-progress-track"><i style={{width:`${routeProgress}%`}}/></div><small>{nextStation ? `Sledeća stanica: ${nextStation.name} · ${nextStation.km-distance} km` : "Stigao/la si u Vranje!"}</small></div><div className="side-note"><Flame size={15}/> Kilometraža zavisi od retkosti odgovora i brzine.</div></aside></section>}
  <section className="bottom-strip"><div><strong>7</strong><span>VOZILA U FLOTI</span></div><div><strong>∞</strong><span>PARTIJA</span></div><div><strong>8</strong><span>PITANJA PO PARTIJI</span></div><div><strong>25s</strong><span>PO PITANJU</span></div></section>
  <footer><span>© DOKLE, BRE? UNLIMITED</span><span>NAPRAVLJENO U SRBIJI <b>♥</b></span></footer>
 </main>;
}
export default App;