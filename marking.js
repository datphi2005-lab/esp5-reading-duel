// Automatic marking for ESP V Reading Duel.
//
// Every key point in tasks.js has a RULE here (same order as its "keys"). An answer earns a key
// point when it matches the rule. Rule syntax:
//   "a, b, c"          → the answer must contain a OR b OR c
//   "a, b & c, d"      → (a OR b) AND (c OR d)
//   "2/ a & b & c"     → at least 2 of the &-groups must match
//   word*              → any word starting with "word"  (retaliat* = retaliate, retaliation, …)
//   word               → that exact word / phrase (whole words only)
//   a ~ b              → a, then b within the next 3 words  (reduc* ~ depend* = "reduce their dependence")
// Matching ignores case, accents (so Vietnamese works with or without dấu), punctuation and apostrophes
// (write "can't" → it matches "can't" and "cant").

const RULES = {};
function R(id, ...rules) { RULES[id] = rules; }

// ───────── UNIT 1 ─────────
R("1.word.0", "stop*, eas*, reliev*, relief, lift*, loosen*, reduc*, lessen*, end, ends, ending, remov*, withdraw*, back off, let go, releas*, soften*, cut back, no longer",
  "crush*, chok*, strangl*, suffocat*, squeez*, stranglehold, chokehold, heavy pressure, intense pressure, maximum pressure, extreme pressure, harsh pressure, strong pressure, pressure campaign, so much pressure, enormous pressure, great pressure, severe pressure");
R("1.word.1", "withstand*, withstood, endur*, absorb*, resist*, surviv*, tolerat*, cope, coping, match*, keep up, hold out, stand up, outlast*",
  "retaliat*, hit back, strike back, fight back, back down, backs down, backed down, give up, gives up, gave up, upper hand, advantage*, win, wins, winning, superior*, prevail*, retreat*, concede*, chicken*, blink*");
R("1.word.2", "stake*, rais*, increas*, escalat*, heighten*, intensif*, step* up, ramp* up, harsher, tougher, more aggressive",
  "more pressure, greater pressure, further pressure, extra pressure, increas* ~ pressure, add* pressure, intensif* ~ pressure, heighten* ~ pressure, more threat*, bigger threat*, tougher, harsher, more aggressive, more risk*, higher risk*, riskier");
R("1.word.3", "redirect*, divert*, chang*, mov*, turn*, reorient*, diversif*, rerout*, switch*, transfer*",
  "other countr*, other market*, new market*, other partner*, new partner*, elsewhere, other region*, rest of the world, away from america*, away from the us, away from the u s, instead of america*, diversif*, different countr*, different market*, global south, alternativ*");
R("1.word.4", "prov*, justif*, confirm*, validat*, right, correct, correctly, wise, wisdom, legitimi*, support*",
  "self relian*, self reliant, self suffic*, techno*, technolog*, industr*, superpower*, hostile world, independen*, manufactur*");
R("1.word.5", "appear*, pretend*, look*, seem*, perform*, act, acting, display*, public*, fake*, superficial*, symbolic*, staged, gesture*, image, on the surface, outward*",
  "reduc*, eas*, calm*, lower*, cool*, defus*, lessen*, tension*, truce, peace*, pause*, friendl*, cooperat*, reconcil*, relax*, soften*");
R("1.comp.0", "withstand*, withstood, resist*, endur*, surviv*, absorb*, retaliat*, hit back, fight back, strike back, escalatory dominance, tit for tat, counter*",
  "norm*, rule*, system*, licens*, licenc*, order, regime",
  "strong*, strength*, power*, boost*, consolidat*, legitima*, vindicat* & xi, party, communist*, leader*, leadership, government");
R("1.comp.1", "credib*, empty, bluff*, hollow, not serious, chicken*, taco, follow through, not believ*, unbeliev*, cannot carry out, can't carry out",
  "hurt*, damag*, harm*, cost*, backfir*, pain*, suffer*, turmoil, crash*, slump* & america*, us, u s, itself, own, both, washington, wall street",
  "upper hand, advantage*, escalatory dominance, dominan*, winning, wins, stronger, leverage, prevail*, edge");
R("1.comp.2", "port*, shipping fee*, ship fee*, docking",
  "antitrust, anti trust, investigat*, probe*, monopol*",
  "soy*",
  "rare earth*, rare metal*, critical mineral*");
R("1.comp.3", "licens*, licenc*, permit*, approv*",
  "semiconductor*, chip*, export control*, playbook");
R("1.comp.4", "bully*, hostil*, vindicat*, prov* ~ right, justif*, confirm*, validat*",
  "double* down, five year, 5 year, techno national*, nationalis*, self relian*, self suffic*, continu*, intensif*, commit*");
R("1.comp.5", "tariff*, trade barrier*, protectionis*",
  "bureaucra*, nightmare, red tape, paperwork, burdensome, complicat*",
  "diversif*, depend*, relian*, alternativ*, innovat*, decoupl*, de risk*, move away, other supplier*");
R("1.summary.0", "withstand*, withstood, resist*, retaliat*, back* down, backed down, retreat*, hit back, fight back, escalatory dominance, upper hand, chicken*, taco",
  "norm*, rule*, licens*, licenc*, new market*, other market*, redirect*, geography, trading system",
  "strong*, strength* & xi, party, communist*, leader*, leadership",
  "risk*, loser*, everyone lose*, all lose, lose*, danger*, backfir*, nightmare, open commerce, open trade");

// ───────── UNIT 2 ─────────
R("2.word.0", "magic*, miracul*, remarkabl*, extraordinar*, special, unique*, skill*, art, abilit*, ability, secret, mysterious*, wonder*",
  "turn*, combin*, merg*, integrat*, transform*, convert*, join*, fus*, together, unif* & countr*, nation*, state*, member*");
R("2.word.1", "together, combin*, collective*, united, join*, cooperat*, as a group, as a whole, bloc",
  "separate*, individual*, alone, on their own, apart, each country, single countr*");
R("2.word.2", "ban*, block*, restrict*, cut* off, halt*, stop*, limit*, sanction*, boycott*, export control*, deny*, withhold*",
  "tool*, leverage, pressure*, coerc*, threat*, forc*, punish*, intimidat*, blackmail*, influence");
R("2.word.3", "superpower*, great power*, major power*, two powers, two giants, giant*, big power*, america* ~ china*, us ~ china*, china* ~ america*, china* ~ us, united states ~ china*, china* ~ united states",
  "force, forc*, might, coerc*, no rule*, without rule*, ignor* rule*, disregard*, lawless*, aggress*, bully*, survival of the fittest, brute, strongest");
R("2.word.4", "gain*, benefit*, exploit*, take* advantage, capitaliz*, capitalis*, profit*, popular*, boost*, harness*, momentum, surf*",
  "discontent*, dissatisf*, anger*, angry, frustrat*, unhapp*, resent*, disillusion*, grievanc*, distrust*, mistrust*, upset*, complain*");
R("2.word.5", "harm*, dangerous*, damag*, poison*, destructiv*, deadly, unhealthy, mix*, combin*, blend*, cocktail",
  "stagnat*, slow growth, no growth, stuck, standstill, sluggish*, declin*, fragment*, recrimin*, blame*, division*, divid*, split*");
R("2.word.6", "help*, benefit*, advantage*, favour*, favor*, strengthen*, boost*, aid*, serve*, support*, empower*",
  "populis*, far right, right wing, nationalis*, extremis*, right parties");
R("2.word.7", "avoid*, resist*, reject*, ignor*, refus*, not follow*, stop*, abandon*, steer clear, turn away, not chase*",
  "fashion*, trend*, popular*, obsess*, craze*, fixat*, hype*, fad*, enthusias*, preoccup*, love & manufactur*, factor*, industr*");
R("2.comp.0", "future, superpower*, leader*, lead*",
  "manufactur*, factor*, armies, army, militar* & law*, regulat*, rule*, legal*, norm*",
  "bloc*, nation state*, integrat*, merg*, combin*, alchemy, transmut*, sum of*, one entity, single entity");
R("2.comp.1", "compet*, innovat*, car, cars, carmak*, automak*, auto industr*, vehicle*",
  "dump*, subsid*, deficit*, cheap export*, flood*",
  "embargo*, rare earth*, chip*, semiconductor*, weaponi*, export ban*, export restrict*, export control*, depend*");
R("2.comp.2", "nato & doubt*, question*, uncertain*, commit*, guarantee*, abandon*, unreliab*, threat*, pull* out, withdraw*",
  "trade deal*, trade agreement*, deal*, agreement*, tariff*");
R("2.comp.3", "tough*, new, strong*, assertiv*, firm*, bold*, hard*, decisiv*, realis*, pragmati*",
  "power*, influence*, strength*, leverage*, use, using");
R("2.comp.4", "everything, all sectors, grain*, timber*, too many, everywhere, spread*, wide range, declin*, abus*, excuse*",
  "consumer*, taxpayer*, tax*, higher price*, prices",
  "not work*, fail*, ineffect*, not succeed*, not effective, electric vehicle*, ev, evs, own terms, no effect, useless, may not");
R("2.comp.5", "dynamism, dynamic*, sovereign*, rob*, steal*, take* away, stifl*, drain*, vitality, independen*",
  "national capital*, national government*, nation state*, national level, member state*, individual countr*, each countr*, own countr*, nationally, national");
R("2.comp.6", "rule*, norm*, rules based, law*, order",
  "market*, conven*, expertis*, bring* together, attract*, size",
  "like minded, partner*, india, mercosur, cptpp, trade deal*, trade agreement*, alliance*, allies, coalition*, other countr*, smaller countr*");
R("2.comp.7", "trade rule*, wto, rules, legal*, anti dumping, antidumping, law*, investigat*, duties, tariff*",
  "diversif*, other supplier*, new supplier*, different supplier*, alternativ*, stockpil*, reduc* ~ relian*, reduc* ~ depend*, less depend*",
  "anti coercion, countermeasure*, counter measure*, retaliat*, curb*, export restrict*, export control*, restrict* export*");
R("2.comp.8", "money, sum*, growth, wealth, gain*, opportunit*, on the table, potential, lose*, loss*, miss*, waste*, forgo*",
  "service*, competitiv*, single market, goods",
  "populis*, elite*, out of ideas, incompeten*, competence, vindicat*, complaint*, bicker*, timid*");
R("2.comp.9", "persuad*, convinc*, tell*, explain*, prepar*, inform*, educat*, win over & voter*, citizen*, public, people, population",
  "destiny, take control, takes control, grab* hold, own future, its fate, forc*, impos*, crush*");
R("2.summary.0", "superpower*, regulat*, comfort*, rules based, squeez*, caught between, between america, between the us, between china, sandwich*, pressure* from",
  "protectionis*, protect*, tariff*, industrial polic*, populis* & backfir*, counterproductiv*, harm*, danger*, risk*, accelerat*, worsen*, fail*",
  "integrat*, reform*, trade deal*, partner*, like minded, tough*, anti coercion, diversif*, defend* rule*, single market",
  "persuad*, convinc*, voter*, destiny, take control, crushing change, forc*");

// ───────── UNIT 3 ─────────
R("3.word.0", "undermin*, weak*, damag*, reduc*, hurt*, crippl*, destabili*, attack*, overthrow*, toppl*, harm*, diminish*, erod*, punish*, defeat* & evil, wicked, bad, criminal*, hostile, rogue, dangerous, malicious, immoral, enemy, tyrann*, brutal*",
  "block*, stop*, prevent*, halt*, end, ending, frustrat*, foil*, derail*, disrupt*, curb*, hinder*, obstruct*, deny*, sabotag* & nuclear*, nuke*, atomic*, bomb*, weapon*");
R("3.word.1", "intimidat*, frighten*, scar*, subdu*, deter*, threaten*, bully*, submi*, coerc*, suppress*, contain*, tam*, back* down, fear*, afraid*, overpower*, khuat phuc",
  "rising, rise*, grow*, emerg*, increasingly, more powerful, stronger, up and coming, expanding, powerful");
R("3.word.2", "attack*, strik*, assault*, hit*, aggress*, violent*, angr*, furious*, bomb*, war*",
  "declin*, weaken*, fading, fade*, decreas*, diminish*, shrink*, wan*, slipping, losing ~ power, lose* power, dwindl*, ebbing, erod*");
R("3.word.3", "during, discuss*, debat*, convers*, rumou*, rumor*, speculat*, talk* of, talk* about, amid*",
  "withdraw*, leav*, exit*, retreat*, end* the war, ending the war, quit*, get out, getting out, pull* back");
R("3.word.4", "offer*, invit*, bid*, put out, open*, propos*, award*, give*, provide*, auction*, call for",
  "profit*, lucrativ*, money making, well paid, high value, valuable, rewarding, big money, gainful, beo bo & reconstruct*, rebuild*, recover*, repair*, restor*, post war, after the war, tai thiet");
R("3.word.5", "own interest*, self interest*, own benefit*, own advantage*, own gain*, selfish*, pragmati*, for itself, own good, self serving, self advantage*, own sake, tu loi",
  "predictab*, reliab*, consisten*, dependab*, stable, stabl*, trust*, steady, count on, rely on, relied on");
R("3.word.6", "realist*, practical*, pragmati*, rational*, cold*, logical*, careful*, sober*, clear eyed, unsentimental*, shrewd*, thorough*",
  "overlook*, miss*, ignor*, fail* to see, fail* to consider, fail* to notice, cannot see, can't see, doesn't see, does not see, neglect*, weakness*, gap*, flaw*, risk*, possibilit*, unaware*, not consider*");
R("3.word.7", "right to rule, depend*, relies, relying, rely, based on, built on, comes from, come from, validity, authority, justif*, acceptance",
  "2/ prosper*, econom*, wealth*, rich*, growth, success* & strict*, control*, iron*, harsh*, tight*, authoritarian*, order, discipline*, repress* & unique*, special*, superior*, exceptional*, greatness, pride, nationalis*");
R("3.word.8", "adapt*, accept*, welcom*, thriv*, embrac*, benefit*, reinvent*, exploit*, flexib*, cope, copes, handle*, opportunit* & upheaval, disrupt*, chang*, turmoil, chaos, instab*, unrest, anarchy, uncertain*",
  "isolat*, clos*, retreat*, withdraw*, inward*, cut* off, seal*, hide*, hiding, insular*, protectionis*, shut*");
R("3.comp.0", "declin*, weaken*, ebb*, fading, strategy, restraint, purpose*, hubri*, reckless*, aggress*",
  "middle east, years, bog* down, trap*, stuck, prolong*, quagmire, long war, drawn out, drag* on, fighting fires",
  "east asia, asia, distract*, ally, allies, unreliab*, reliab*, trust*");
R("3.comp.1", "middle east, years, bog* down, trap*, stuck, prolong*, fighting fires, chaos",
  "east asia, asia, attention, focus*, resourc*, divert*, distract*",
  "ally, allies, partner*, reliab*, unreliab*, trust*, wary, offend*, cautious*, energy, raw material*");
R("3.comp.2", "chokepoint*, choke point*, disrupt*, blockad*, hormuz, energy secur*, supply shock*, shortage*, vulnerab*, cut off",
  "reserve*, stockpil*, 1 3*, barrel*, strategic oil, crude",
  "nuclear, solar, wind, coal, renewabl*, diversif*, self relian*, self suffic*, technolog*, tech");
R("3.comp.3", "rare earth*, critical mineral*",
  "pharma*, medic*, drug*, molecul*, chip*, semiconductor*, logistic*, ingredient*",
  "alternativ*, other source*, new source*, other supplier*, substitut*, replac*, diversif*, temporar*, fade*, won't last, not last, diminish*, weaken*");
R("3.comp.4", "independen* & oppos*, against, reject*, not support*, doesn't support, does not support, no support",
  "unif*, reunif*, ambigu*");
R("3.comp.5", "rogue, rip*, tear*, destroy*, abandon*, undermin*, break*, wreck*, dismantl*",
  "thriv*, benefit*, prosper*, export*, disorder*, instabil*, unstable, chaos, legitima*, growth",
  "reinvent*, adapt*, renew*, bounce back, recover*, hidebound, cautious*, ageing, aging, ideolog*, rigid*, conservativ*");
R("3.summary.0", "mistake*, error*, declin*, distract*, blunder*",
  "self relian*, self suffic*, chokepoint*, choke point*, rare earth*, reserve*, vindicat*, security",
  "opportunit*, rebuild*, reconstruct*, green tech*, renewabl*, solar, taiwan, negotiat*, leverage, exploit*",
  "blind spot, rogue, disorder*, instab*, reinvent*, hidebound, risk*, underestimat*, underrat*");

// ───────── UNIT 4 ─────────
R("4.word.0", "below, second, less important, lower, after, behind, beneath, prioriti*, ahead of, over, more important, rather than, instead of, before",
  "value*, ideolog*, democra*, principle* & cost*, burden*, pay*, spend*, contribut*, money, defen*, secur*");
R("4.word.1", "proven, prove*, past, histor*, experience*, record*, previous*, reliab*, reputation",
  "operat*, real, actual*, service, practice, practical*, use, used, field, combat, mission*, deploy*");
R("4.word.2", "large quantit*, large number*, large scale, mass produc*, in bulk, many, quickly, rapidly, scal*, high volume, en masse, large amount*, great number*",
  "missile*, rocket*, artiller*, weapon*");
R("4.word.3", "target* & automatic*, autonom*, self, independent*, own, without human*, ai, artificial intelligen*, machine*, by itself, on its own",
  "decision*, decid*, command*, help*, support*, assist*, advis*, recommend*, choos*, choice*");
R("4.word.4", "civilian*, civil, commercial*, everyday, peaceful, non military, economic, consumer*",
  "militar*, weapon*, war, warfare, armed forces, defence use*, defense use*");
R("4.word.5", "integrat*, build* in*, built in*, incorporat*, insert*, install*, add*, apply*, use, using, equip*, combin*, includ*, implement*, fit*, embed*",
  "sensor*, detect*, command*, control*, guid*, steer*, target*, radar*, weapon*");
R("4.word.6", "new, advanced, modern*, next, future, latest, upgrad*, improved, cutting edge, state of the art",
  "france, french & germany, german");
R("4.word.7", "outcome*, result*, conclusion*, consequen*, effect*, what happened, final, the end",
  "relat*, relevant, address*, connect*, link*, concern*, shed* light, reflect*, illustrat*, show*, contribut*, touch* on, about & old, long, longstanding, debate*, argument*, discussion*, realis*, liberal*, theor*");
R("4.word.8", "exclud*, outside, left out, kept out, shut out, not allowed, not admitted, not accepted, reject*, sidelin*, outsider*, not included, not let in, locked out",
  "ask*, beg*, request*, plead*, appeal*, wait*, hop*, seek*, want* to join, wish* to join, apply*, lobby*");
R("4.word.9", "mainten*, maintain*, repair*, overhaul*, servic*, fix*",
  "restock*, replenish*, refill*, resuppl*, replac*, reload*, stock*, supply, supplies & ammunition, ammo, munition*, weapon*, shell*, bullet*, missile*");
R("4.comp.0", "secur*, realis*, interest* & value*, liberal*, ideolog*, democra*",
  "alliance*, member*, allies, nato, insider*, inside & deal*, contract*, cooperat*, partner*, decid*, determin*, prefer*");
R("4.comp.1", "trump, washington, america*, us, u s & share, burden, pay*, paying, fair share, spend*, contribut*",
  "interoperab*, common system*, compatib*, work together, same system*, standardi*, integrat*",
  "inside, within, keep*, reserv*, exclusiv*, perimeter, among members, among allies, industrial base, transatlantic, consolidat*");
R("4.comp.2", "both, equal*, same, similar*, met, meet, democrac*, requirement*",
  "trusted, ally, allies, alliance*, nato, partnership*, deepen*",
  "supply chain*, european, europe, integrat*, opportunit*, business*, industr*");
R("4.comp.3", "every effort, did everything, best, tried, all it could, effort*, circumspect*, cautious*, proven, backing",
  "nato, alliance* & barrier*, obstacle*, overcome, unable, could not, couldn't, block*, wall",
  "ceiling, structural*, non nato, not a member, not a nato member, outside nato, non member*, membership, limit*, admission, admit*");
R("4.comp.4", "2/ deep strike* & air defen*, air defense, missile defen* & autonom*, drone*, unmanned",
  "econom*, money, financ*, fund*, heft, budget*, resourc* & political*, will, determin*, commitment");
R("4.comp.5", "autonom*, independen*, self relian*, self suffic*, sovereign*, own capabilit*",
  "transition*, temporar*, short term, gap*, urgent*, for now, stopgap, stop gap, interim, until, phase",
  "redirect*, inward*, within europe, in europe, european supplier*, european industr*, european produc*, reduc* ~ depend*, less depend*, leverage, reduc* ~ relian*, continent");
R("4.comp.6", "liberal* & value*, democra*, cooperat*, trust*, transparen*",
  "realis* & secur*, power*, interest*");
R("4.comp.7", "1953, mutual defen*, treaty, bilateral alliance*, washington, us alliance, alliance with the us, alliance with america, american alliance, united states",
  "industr*, shipbuild*, logistic*, munition*, mro, maintenance*, integrat*, bilateral*");
R("4.summary.0", "secur*, alliance*, membership & value*, liberal*, democra*",
  "burden*, fair share, trump, interoperab*, korea*, hanwha, submarine*, canada, carney",
  "autonom*, independen*, european industr*, european defen*, own defen*, rutte, edip, globaleye, saab, alternativ*, inward*",
  "realis*, decor*, structure*, liberal*");

// ───────── UNIT 5 ─────────
R("5.word.0", "rival*, enem*, adversar*, opponent*, hostile, oppos*, foe*, superpower*, two countr*, two side*, two powers, both sides, two nations, nuclear power* & trap*, stuck, confin*, together, locked, closed, no escape, confront*, stand off, standoff, tense*, situation",
  "destroy*, destruct*, kill*, annihilat*, wipe out, mutual*, each other, suicid*");
R("5.word.1", "self control, self restraint, restraint, control*, caution*, moderat*, limit* & great*, high*, maximum, max*, extreme*, most, utmost, very, total, full*, strict*",
  "arms race, not expand*, no expan*, refrain*, hold* back, small arsenal, limited arsenal, not build*, not increas*, avoid* ~ arms race, never ~ arms race");
R("5.word.2", "detect*, spot*, warn*, alert*, notic*, identif*, sens*, see*, track*, radar*, signal* & attack*, missile*, strike*, incoming, launch*, threat*",
  "before & arriv*, land*, hit*, reach*, struck, strike*, impact*, destroy*");
R("5.word.3", "df 26, df26, chinese ~ missile*, chin* ~ missile*, beijing ~ missile*, missile* ~ china, missile* ~ chinese",
  "hit*, strike*, destroy*, reach*, attack*, target*, capable, able, range & guam, base*, us, u s, america*");
R("5.word.4", "ideal*, optimal*, optimum, perfect*, best, balance*, middle, compromise*, right level, right amount, in between, moderate*",
  "great power*, status, responsib*, respect*, prestig*, credib*");
R("5.word.5", "overkill, excess*, unnecessar*, pointless*, redundant*, too much, too many, beyond need*, more than need*, wasteful*, useless*, needless*, extra",
  "already destroy*, already ruin*, already in ruins, again, twice, once more, rubble, ruin*, already dead, already flatten*, further destr*, additional destr*, more destruction");
R("5.comp.0", "no treaty, no limit*, no replacement, not replaced, without replacement, expir*, no longer, no agreement, lapsed, no constraint*, without limit*, unlimited, no arms control",
  "china, chinese & third, build* up, buildup, expand*, expansion, grow*, rapid*, fast*, modern*, increas*",
  "arms race*, three way, new race, escalat*");
R("5.comp.1", "240",
  "600, 1000, 2030",
  "divers*, alert, launch on warning, variet*, silo*, types, modern*, ready, readiness, quick*");
R("5.comp.2", "contradict*, not match*, don't match, do not match, not align*, mismatch*, inconsisten*, gap, differ*, hypocri*, not the same, contrast*, not consistent, not fully, not exactly, not reflect*, not tell",
  "hid*, mask*, conceal*, disguis*, cover*, justif*, propaganda, rhetoric*, image, unsure, uncertain*, ambigu*, deceiv*, decept*, mislead*, build up, buildup, determin*, expan*, strengthen*, modern*");
R("5.comp.3", "not match*, no need to match, not have to match, doesn't have to match, not compet*, no overkill, not overkill, rather than overkill, far more, outnumber*, overpower*, no longer, doesn't focus, not focus*, not try*, not aim*",
  "enough, sufficien*, deter*, adequate*, survivable, devastat*, unacceptable damage, goals");
R("5.comp.4", "defeat*, los*, lose, losing, catastroph*, disaster*, collaps*",
  "conventional*, non nuclear, ordinary war, traditional war*, regular war*, military defeat, taiwan");
R("5.comp.5", "russia*",
  "india*, pakistan*, chain reaction, domino*",
  "allies, ally, south korea, own nuclear, own weapons, own bomb*, own deterren*, proliferat*, unpredictab*, unstable, instab*");
R("5.summary.0", "new start, treaty, expir* & china*, chinese, third",
  "divers*, alert, second strike, flexib*, status, great power*, launch on warning, silo*",
  "debat*, how many, sufficien*, overkill, heritage, slow*, decades, moderni*",
  "arms race*, russia*, india*, pakistan*, allies, proliferat*, unpredictab*");

// ───────── UNIT 6 ─────────
R("6.word.0", "obstacle*, own problem*, themselves, self inflict*, own fault, own worst enemy, self made, sabotag*",
  "overregulat*, over regulat*, too much regulat*, excessive regulat*, too many rules, red tape, bureaucra*, fail* ~ integrat*, not integrat*, paperwork");
R("6.word.1", "more and more, ever more, increasing*, growing, endless*, constant*, excessive*, more, many, numerous",
  "paperwork, complian*, red tape, bureaucra*, administrativ*, admin, formalit*, checklist*, forms, documents, box ticking, tick box*");
R("6.word.2", "enough, stop*, no more, put an end, halt*, reject*, refus*, fed up, had it",
  "red tape, bureaucra*, overregulat*, over regulat*, excessive regulat*, too much regulat*, too many rules, paperwork");
R("6.word.3", "mock*, sarcas*, irony, ironic*, joke*, jibe*, ridicul*, scorn*, criticis*, criticiz*, derid*, deris*, insult*, sneer*, dismissiv*",
  "no result*, nothing, ineffect*, useless*, achiev* little, never act*, endless*, slow*, fail*, waste*, talk*, delay*, bog*, stall*, committee*");
R("6.word.4", "detail*, exhaustiv*, comprehensiv*, complete*, thorough*, uniform*, eu wide, same rule*, common rule*, harmoni*, standard*",
  "gold plat*, extra, additional, add*, own rule*, national rule*, national requirement*, embellish*, decorat*, tweak*, variation*, own detail*, fill in");
R("6.word.5", "cannot, can't, unable, not able, impossible, beyond, out of reach, no power, powerless, lack* the power, not within",
  "remov*, overcome, clear*, eliminat*, get rid, push aside, shove*, sweep*, break down, fix*, solv*");
R("6.comp.0", "second, 2nd & econom*",
  "third, 3rd & market*, populat*",
  "brand*, adidas, zara, asml, zeiss, famous");
R("6.comp.1", "gdp, stock*, growth & lag*, behind, slow*, weak*, trail*, underperform*, worse",
  "62, service*",
  "regulat*, red tape, paperwork, bureaucra*, 150bn, 150, reporting");
R("6.comp.2", "2/ russia* & trump, transatlantic, america*, us, u s, united states, washington & china*, chinese, beijing",
  "surviv*, geopolitic*, strong* econom*, stronger econom*");
R("6.comp.3", "simplif*, streamlin*, omnibus*, fewer rule*, cut* red tape, exempt*, reduc* paperwork, deregulat*, less paperwork, reduc* ~ report*",
  "integrat*, single market, pan european, passport*, 28th, gold plat*, capital market*");
R("6.comp.4", "critical, future, important, key, strategic* & restrict*, rule*, stuck, regulat*",
  "stall*, fail*, break* down, broke down, breakdown, disagree*, consensus, difficult*, hard to, obstacle*, resistance, stumbl*, tried before, little to show");
R("6.comp.5", "eu wide, europe wide, pan european, alongside, parallel, side by side, single set, common set, optional, across the eu, across borders, 27 national",
  "100, digital*, online regist*, minimum capital, no capital, cheap*, regist*",
  "stock option*, insolven*, perk*, benefit*, advantage*");
R("6.summary.0", "giant, sleep*, lag*, behind, sluggish*, slow*, stagnat*",
  "regulat*, overregulat*, red tape, bureaucra*, fragment*, paperwork, not really single, cost*",
  "2/ simplif*, streamlin*, omnibus*, deregulat* & integrat*, single market, passport*, 28th, capital market*",
  "obstacle*, barrier*, beyond, limit*, federal*, language*, cultur*, stumbl*, stall*, silver bullet, ai omnibus");

// ───────── UNIT 7 ─────────
R("7.word.0", "transfer*, mov*, send*, shift*, channel*, transmit*, launder* & countr*, border*, international*, abroad, global*, world*, overseas",
  "trac*, untrac*, hidden, hide*, secret*, anonym*, crypto*, encrypt*, undetect*, detect*, invisibl*");
R("7.word.1", "legitima*, legal*, clean*, lawful*, legit*",
  "illegal*, illicit*, dishonest*, criminal*, stolen, dirty, unlawful*, crime*, corrupt*, wrongful* & money, gain*, profit*, earning*, cash, fund*, proceed*, wealth");
R("7.word.2", "expand*, spread*, mov*, extend*, branch* out, grow*, enter*, reach*, establish*, migrat*, operat*",
  "countr*, region*, territor*, nation*, place*, areas, continent*, abroad, internationally, worldwide, around the world");
R("7.word.3", "combin*, circumstance*, condition*, factor*, situation*, mix*, conver*, coincid*, at the same time, together, opportunit*",
  "gang*, criminal*, mafia*, group*, organi*, crim* & enter*, expand*, mov* in, pile in, proliferat*, take over, take advantage, grow*, flourish*, thriv*, exploit*");
R("7.word.4", "control*, charge, authorit*, rul*, dominat*, in command, boss*",
  "decision*, decid*, determin*, dictat*");
R("7.word.5", "own countr*, own jurisdiction*, own territor*, own turf, own border*, national*, boundar*, domestic*, local*, own area*, guard*, protect*",
  "international*, cooperat*, co operat*, collaborat*, cross border, together, global*, interconnect*, coordinat*, rather than, instead of");
R("7.comp.0", "breadth, scale, profession*, sophisticat*, unprecedent*, grow*, expand*, increas*, boom*, surg*, rise*, rising & organi* crime*, organised, organized, gang*, criminal group*, criminal network*, syndicat*, mafia*",
  "violent crime*, violence, murder*, homicid* & fall*, fell, failing, declin*, decreas*, drop*, low*");
R("7.comp.1", "apps, app, encrypt*, crypto*, technolog*, digital*, dark web, secure messag*",
  "synthetic*, man made, artificial drug*, chemical drug*, fentanyl, methamphetamin*, meth",
  "multinational*, agile, diversif*, flexib*, nimble, international criminal*, transnational*, across national border*, adaptab*, multi faceted");
R("7.comp.2", "secret*, privat*, plot*, cannot read, can't read, hidden from police, without being monitored, unread*",
  "trac*, untrac*, anonym*, payment*, transaction*, ransom*, mov* money, transfer*",
  "cyber*, scam*, ransomware, fraud*, dark web, contraband, hack*");
R("7.comp.3", "geograph*, plant*, cultivat*, crop*, coca, popp*, anywhere, location*, area, region*",
  "cheap*, price*, cost*, demand*, afford*",
  "stronger, potent*, powerful, fentanyl, etonitazene, 50 times, 500 times, strength");
R("7.comp.4", "26, allianc*, diplomac*, regulat*, rules",
  "40, 50bn, 50 billion",
  "spread*, expand*, new countr*, internation*, migrat*, abroad, beyond, geograph*");
R("7.comp.5", "national*, perimeter, own countr*, jurisdiction*, turf, border*, divid*, fragment*",
  "political will, unwilling*, reluctan*, not willing, willingness, no appetite, lack* of commitment",
  "fund*, budget*, resourc*, underfund*, poorly, essex, money");
R("7.summary.0", "boom*, grow*, surg*, expand*, rise*, rising, increas*, losing the fight & violen*, murder*, crime rate*",
  "2/ encrypt*, crypto*, technolog*, digital* & synthetic*, drug* & agile, nimble, multinational*, diversif*",
  "polycrim*, diversif*, new countr*, internation*, politic*, assassinat*, ecuador*, albania*, gang rule",
  "perimeter, national*, interpol, underfund*, fund*, budget*, political will, keep up, keep pace");

// ───────── UNIT 8 ─────────
R("8.comp.0", "trump, america*, us, u s, united states, washington & fund*, money, budget*, dues, withdraw*, hostil*, against, cut*, starv*, abandon*, leav*, quit*",
  "security council, deadlock*, charter, paralys*, veto*, annex*, greenland",
  "future, surviv*, existen*, scenario*, collaps*, irrelevan*, threat*");
R("8.comp.1", "dues, not paid, unpaid, hasn't paid, has not paid, didn't pay, did not pay, arrear*, owe*",
  "paus*, 2026, halt* payment*, stop* payment*, freez*, suspend*",
  "aid, unrwa, voluntary, humanitarian, foreign assistance, slash*");
R("8.comp.2", "essential, crucial, key, central, backbone, pillar, foundation, league of nations, ingredient, leader*, biggest donor, largest donor",
  "vacuum, fill*, china*, russia*, brics, sco, replac*",
  "anti american, against america*, against the us, against the u s, rogue, hostile, oppos* america*, oppos* the us, resist*");
R("8.comp.3", "without the us, without america, without the united states, without the u s, moves on, move on, moving forward, go on, carry on, continu*",
  "influence, free from, free of, control, own decision*, own way, spite, autonom*, not against, not depend*, less depend*");
R("8.comp.4", "anti american, against america*, against the us, against the u s, hostile, oppos*, resist*, adversar*",
  "underfund*, fragment*, half dead, weak*, decay*, irrelevan*, piecemeal, pick and mix, single purpose",
  "reform*, reinvent*, trump*, maga*, narrow*, peace*, priorit*, showy, suit*");
R("8.comp.5", "political heart, heart, half dead, security council, spasm*, reflex*, paralys*",
  "single purpose, specialis*, specializ*, agenc*, iaea, aviation, technical bod*",
  "geneva, nairobi");
R("8.summary.0", "crisis, calamit*, worst, trump*, cut*, fund*, hostil*",
  "rogue, anti american",
  "decay*, underfund*, fragment*, half dead",
  "trumpian, trumpif*, reinvent*, reform*, magaf*, secretary general");

// ───────── UNIT 9 ─────────
R("9.word.0", "serious*, major, significant*, grave, harsh, huge, intense, devastat*, heavy damage, substantial*, considerabl*",
  "unequal*, unevenly, differ*, vary, varies, varied, not equal*, more than others, some region*, some countr*, disproportionat*, not the same");
R("9.word.1", "discard*, outdated, old fashioned, abandon*, forgotten, dismissed, obsolete, thrown away, rejected, past, old idea*, old belief*, old view*",
  "again, relevant, back, return*, reviv*, comeback, valid, resurfac*");
R("9.word.2", "downplay*, play* down, minimi*, small, minor, trivial*, belittl*, understat*, insignificant, short trip, brief",
  "almost ~ over, nearly ~ over, almost ~ finished, nearly ~ finished, almost ~ done, nearly ~ done, almost ~ complete*, nearly ~ complete*, pretty much ~ over, basically ~ over, pretty much ~ done, mostly ~ done, mostly ~ over, wrapp* up, coming to an end, near* ~ end, about to end, ending soon, over soon, finish* soon");
R("9.word.3", "compet*, outbid*, rival*, fight*, scrambl*, race & buyer*, offer*, bid*, price*, pay*",
  "immediate*, instant*, right away, on the spot, short notice, prompt*, now, quick delivery, cash market");
R("9.word.4", "unable, cannot, can't, not able, fail* to pay, struggl*, afford*, default*, inability",
  "rising, increas*, grow*, soar*, higher, mount*, larger, bigger, swollen, spiral*, escalat*, balloon* & import*, bill*, cost*, payment*, debt*");
R("9.word.5", "reduc*, damag*, harm*, hurt*, lower*, decreas*, weaken*, dent*, declin* & touris*, visitor*, flow*, travel*, revenue*, income",
  "long after, after the war, after the fighting, after the conflict, even after, lasting, long term, years after, for years, persist*, linger*");
R("9.comp.0", "still, again, not a thing of the past, return*, can still, crisis, shock*, scrapheap",
  "15, fifth, lng",
  "fertili*, sulphur, sulfur, helium, copper, chip*, food, commodit*");
R("9.comp.1", "150, 200, recession*, stagflation*, 1970s, inflation*",
  "s p 500, sp 500, america* market*, us market*, us stock*, american stock*, modest*, barely, slight*",
  "europe*, asia*, japan*, korea*");
R("9.comp.2", "net exporter, net energy exporter, export*, fracking, oil intensi*, efficien*, less depend*, self suffic*",
  "pump*, petrol, gasoline, gas price*, fuel price*, consumer*, demand*",
  "fed, federal reserve, interest rate*, rate cut*, cut* rate*, inflation*");
R("9.comp.3", "lng, liquefied, russia*",
  "inflation*, expectation*",
  "ecb, central bank, interest rate*, rate rise*, rais* rate*, rate hike*, hike*, rais* interest");
R("9.comp.4", "depend*, reliant, relies, rely, import*, 87, 86, hormuz",
  "stockpil*, reserve*, 100 days, 40 days, storage",
  "export*, price control*, control* price*, subsid*, refiner*, cap*, shield*, protect* consumer*, diesel, state owned");
R("9.comp.5", "import*, 87, 84, 95, middle east, gulf, depend*",
  "poor*, bidding war*, outbid*, deficit*, currenc*, rupee, balance of payment*, current account",
  "remittanc*, subsid*, shortage*, ration*, imf, food price*, debt*");
R("9.comp.6", "metal*, chemical*, aluminium, aluminum, smelter*, plant*, factor*",
  "touris*, tax*, propert*, real estate, visitor*",
  "image, safe, stable, reputation, hub, taint*, brand");
R("9.comp.7", "lasting, long term, permanent*, recession*, model, stagflat*, inflation*",
  "already",
  "lever*, control*, iran*, revolutionary guard*");
R("9.summary.0", "hormuz, energy shock*, supply shock*, oil shock*, biggest",
  "america*, us, u s, united states & least, less exposed, less vulnerab*, net exporter, fracking",
  "europe*, asia*, japan*, korea*, india*",
  "gulf, recession*, tourism, model");

// ───────── UNIT 10 ─────────
R("10.word.0", "trade, flow*, cooperat*, exchang*, movement*, globali*, interconnect*, commerce, supply chain*",
  "block*, clog*, uncertain*, unpredictab*, disrupt*, stuck, jam*, halt*, stopped, obstruct*, slow*, frozen, stagnat*, unstable");
R("10.word.1", "overall, final, total, end result, outcome*, consequence*, in the end, ultimately, combined effect, sum",
  "unpredictab*, uncertain*, danger*, risk*, unstable, unsafe, volatile, instab*, chaotic");
R("10.word.2", "weak*, vulnerab*, fragil*, risk*, flaw*, problem*, danger*",
  "later, future, eventual*, over time, down the line, in time, long term");
R("10.word.3", "illusion*, belief*, myth*, assumption*, dream*, fantas*, idea, trust, confidence, faith, naive* & end*, broken, shatter*, gone, over, disappear*, collaps*, destroy*, no longer",
  "harmless*, safe, benign, innocent*, no risk, risk free, beneficial, peaceful, positive, good");
R("10.word.4", "smaller, less, lower, fewer, reduced, limited, modest & gain*, profit*, benefit*, windfall*, growth, boom*, good time*, success*",
  "resilien*, withstand*, absorb*, surviv*, recover*, cope, coping, protect*, cushion*, less damage, less harm, smaller loss*, bad time*, crisis, crises, shock*");
R("10.comp.0", "depend*, relian*, multiple, several, many, divers*, competing, various, different, options, relationship*, partner*",
  "shock*, covid*, pandemic*, ukrain*, tariff*, iran*, crisis, crises & unreliab*, unpredictab*, uncertain*, betray*, trust*, can't rely, cannot rely, not reliable, insecur*, volatil*");
R("10.comp.1", "prosper*, growth, cheap*, open market*, value chain*, rich*, free trade, wealth",
  "2008, contagi*, financial crisis, lehman*, spread*, chain reaction",
  "weaponi*, swift, huawei, coerc*, leverage, russian gas, gas, shortage*");
R("10.comp.2", "divers*, redundan*, new trade, trade deal*, trade agreement*, mercosur, mexico, partner*, both, multiple",
  "self suffic*, self relian*, industrial polic*, subsid*, stockpil*, domestic*, autarky",
  "superpower*, chips act, chips and science, pax silica, indigeni*, renminbi, even the us, even china, washington, beijing, major power*");
R("10.comp.3", "defen*, militar*, ukrain*, poland, philippine*, australia*, nato",
  "energy, lng, gas, grid, baltic*, renewabl*, solar, batter*, pipeline*",
  "mineral*, rare earth*, kazakhstan, namibia",
  "diplomac*, diplomatic*, summit*, asean, brazil*, india*, britain, uk");
R("10.comp.4", "reckless*, vindictiv*, betray*, unreliab*, mercurial*, unpredictab*, tariff*, adventuris*",
  "opaque*, authoritarian*, punish*, extractiv*, coerc*, slight*",
  "russia* & weak*, declin*, diminish*, sanction*, constrict*, estrange*, shrink*, prestige, smaller",
  "rule*, un, united nations, security council, norm*, order, wto, crumbl*");
R("10.comp.5", "unreliab*, wobbl*, unstable, untrust*, cannot rely, can't rely, not reliable, not dependable",
  "energy, food, medicin*, ai, chokepoint*, insecur*, uncertain*, unknown, nobody knows, no one knows, future order",
  "any outcome, prepar*, any scenario, whatever, all outcome*, ready, insur*, safeguard*, responsible statecraft, prudent");
R("10.comp.6", "efficien*, cost*, output loss*, fragment*, lower highs",
  "transaction*, value*, democra*, ideolog*, dissimilar regime*, overlook*",
  "still matter*, sensitive, security, intelligence, defen*, trust, not entirely, one variable");
R("10.comp.7", "stockpil*, arm*, prolif*, non prolif*, nonprolif*, weapon*",
  "test*, skirmish*, brinkmanship, cyber*, grey zone, gray zone, below the threshold, boundar*, taiwan, provocat*",
  "deterren*, credib*, clarity, clear, signal*");
R("10.comp.8", "nimble*, adapt*, flexib*, agil*, ukrain*, forecaster*, negotiator*",
  "vulnerab*, struggl*, weaker states, small states, smaller states, many countr*",
  "climate*, ai, artificial intelligen*, long term, resourc*");
R("10.comp.9", "middle power*, smaller power*, small countr*, smaller countr*, band together, cooperat*, work together, join forces, carney, coalition*",
  "institution*, rule*, norm*, order, predictab*, framework*, pact*",
  "future us, future u s, future american, future administration*, next administration*, less need*, less necessary, reduc* the need, no longer need*, join*");
R("10.summary.0", "hedg* & depend*, new normal, multiple, divers*, partner*, option*",
  "globali*, weaponi*, interdependen*, trust",
  "2/ trade & defen*, militar* & energy & mineral* & diplomac*, diplomatic*",
  "prudent, middle power*, danger*, less efficient, inefficien*, costly, transactional*, predictab*");

// ───────── UNIT 11 ─────────
R("11.word.0", "use*, using, utili*, made use, make use, exploit*, draw* on, rel* on, take advantage, capitali* & tie*, alliance*, partnership*, relationship*, connection*, network*, allies, friend*",
  "vaccine*, dose*, immuni*, shot*, jab* & want*, desir*, sought, demand*, need*, coveted, popular, valuable, precious, scarce");
R("11.word.1", "reconsider*, rethink*, re think*, re evaluat*, reevaluat*, reassess*, re assess*, review*, re examin*, reexamin*, question*, revisit*",
  "narrow*, limited, limit*, restrict*, one sided, rivalry, only, too simple, simplistic");
R("11.word.2", "reviv*, reactivat*, restor*, renew*, bring back, rebuild*, reestablish*, re establish*, resum*, strengthen*, revitali*",
  "small, few, quad, limited number, handful, small scale");
R("11.word.3", "advantage, exploit*, capitali*, benefit*, opportunit*, seiz*, profit*, make use",
  "gap, vacuum, absence, empty, space, failure, weakness, missing, lack, fill*");
R("11.word.4", "many source*, various source*, various supplier*, multiple source*, multiple supplier*, different source*, different supplier*, many supplier*, divers*, varied, variety, range of",
  "self relian*, self suffic*, independen*, sovereign*, own vaccine*, control its own, own supply, autonom*, produc* its own");
R("11.word.5", "avoid*, prevent*, escap*, protect*, stay out, steer clear, shield* & harm*, hurt*, damag*, suffer*, trapped, caught, victim*, consequence*, affected, hit",
  "rival*, competition*, compet*, conflict*, power*, geopolitic*, struggle*, fight*");
R("11.word.6", "produc* ~ own, own vaccine*, domestic*, home grown, homegrown, licen*, permission, right* to produce, manufactur* ~ own, local* produc*",
  "political*, politic*, geopolitic*, strings, conditions, constraint*, burden*, interference, obligation*, baggage, neutral* & fewer, less, few, minimal, without, no, free of");
R("11.word.7", "independen*, actively, active, own power, autonom*, self determin*, exercis*, freedom",
  "decision*, decid*, choice*, choos*, own way, passive*, instead of simply, rather than simply, not simply");
R("11.word.8", "self suffic*, own vaccine*, produc* their own, domestic*, independen*, own production",
  "divers*, multiple source*, different supplier*, various source*, multilateral*, covax, international institution*, many supplier*");
R("11.word.9", "interpret*, descri*, depict*, present*, portray*, view*, characteri*, framing, frame*, narrative, image, idea, claim* & comeback, return*, reviv*, renewed, resurg*, revival, reactivat*, restor*",
  "counter*, balanc*, challeng*, oppos*, contain*, check*, rival*, compet*, against, respons*, answer* & china*, chinese, beijing");
R("11.comp.0", "soft power, influenc*, image, prestige, reputation",
  "allian*, allies, partnership*, ties",
  "geopolitic*, compet*, rival*, beyond humanitarian, not just humanitarian, more than humanitarian, strategic");
R("11.comp.1", "humanitarian*, scien*, cooperat*, collaborat*, aid",
  "geopolitic*, rivalry, strategic, compet*, tool, instrument*, national interest*",
  "recipient*, agency, negotiat*, sovereign*");
R("11.comp.2", "domestic*, home, own population, warp speed, defense production act, nationalis*, restrict* export*, no export*, none",
  "quad",
  "covax, donat*");
R("11.comp.3", "china*, chinese & sale*, sell*, sold, bilateral*, commercial*, export*",
  "donat*, covax, indirect*, multilateral*, quad",
  "infection*, domestic*, own population, priorit*, capacity, production capabilit*");
R("11.comp.4", "sale*, sell*, purchas*, buy*, licen*, commercial*",
  "independen*, sovereign*, autonom*, vulnerab*, exposure, bargaining power, less depend*, whim*, sudden",
  "multilateral*");
R("11.comp.5", "trading partner*, trade partner*, relocat*",
  "eager, interest*, every source, all source, keen, engage*, attract*",
  "divers*, indonesia*, philippine*, more donation*");
R("11.comp.6", "divers*, many source*, various source*, multiple source*, different source*, eastern and western, western and eastern, spread*",
  "licen*, mrna, transfer*, who hub",
  "sovereign*, hub, self suffic*, self relian*, independen*");
R("11.comp.7", "technolog*, licen*, transfer*",
  "domestic*, local*, home grown, own production, self suffic*, sovereign*",
  "sale*, donat*, less effective, away from, shift* from, mov* from, instead of");
R("11.comp.8", "domestic*, local*, own production, home grown, self suffic*, sovereign*, export restrict*",
  "influenc*, power, role, leverage, gain*",
  "lock* out, refus*, restrict*, exclud*, lose*, diminish*, miss out, left out");
R("11.comp.9", "vaccinat*, support*, boost*, help*, supply*, distribut*, immuni*",
  "china*, chinese, beijing & counter*, balanc*, neutrali*, contain*, challeng*, check*");
R("11.summary.0", "rival*, compet*, geopolitic*, great power*, arena",
  "2/ sale*, sold, sell*, bilateral* & donat*, covax, quad",
  "agency, recipient*, divers*, vietnam*, purchas*, negotiat*, sovereign*",
  "technolog*, licen*, transfer*");

// ───────── UNIT 12 ─────────
R("12.word.0", "benefit*, gain*, saving*, profit*, money, advantage*, reward*, bonus, economic*, resourc*, financial*",
  "defen*, militar*, arm*, security & less, lower, reduc*, cut*, decreas*, saving*, low, end of the cold war, after the cold war");
R("12.word.1", "eastern europe*, east europe*, geograph*, territor*, distance, between them and russia, between russia",
  "guarantee*, oblig*, article 5, collective defen*, us protect*, american protect*, protected by the us, protected by america*, protection of the us, umbrella, nato ~ defen*, nato ~ protect*, nato ~ guarantee*, defend them, defend europe");
R("12.word.2", "rule*, norm*, standard*, law*, regulat*, value*",
  "militar*, armed force*, army, hard power, soft power");
R("12.word.3", "alone, abandon*, without help, without support, without us, no help, no support, on their own, by themselves, unsupported, deserted",
  "defend*, protect*, look after, take care, surviv*, manage, cope, own security, self defen*, fight*");
R("12.word.4", "approach*, initiativ*, gesture*, step*, move*, effort*, offer*, outreach, proposal*, opening, attempt*, reach* out, friendly",
  "negotiat*, talks, keep* ~ support, keep* ~ troop*, maintain* ~ support, maintain* ~ troop*, preserv*, us troop*, american troop*, security commitment*, keep* ~ commitment*, maintain* ~ commitment*");
R("12.word.5", "display*, demonstrat*, show*, gesture*, sign*, act, signal*, express*, performance",
  "deferen*, submi*, obedien*, respect*, loyal*, humbl*, servil*, subordinat*, bow*, kowtow*, comply*, complian*, surrender*, subservien*, yield*");
R("12.word.6", "cost*, price*, pay*, sacrific*, unequal*, imbalanc*, trade off, concession*",
  "secur* guarantee*, protect*, safety, umbrella, us security, american security, defen* guarantee*, defended, protection");
R("12.word.7", "president*, leader*, administration*, whoever, white house, government",
  "decision*, decid*, control*, command*, charge, power*, authorit*, rul*, dictat*");
R("12.comp.0", "asia* & accept*, deal*, work with, adapt*, negotiat*, cooperat*, opportunit*, embrac*, comply*, pragmat*, transactional*",
  "europe* & resist*, reject*, oppos*, pessimis*, resent*, de american*, distanc*, disdain*, bristl*, independen*, autonom*, reluctan*");
R("12.comp.1", "no threat*, no direct threat*, no serious threat*, insulat*, safe, peace dividend, cold war, secure, no existential, without threat*",
  "nato, eastern europe*, buffer*, protected, shield*, guarantee*");
R("12.comp.2", "norm*, rule*, standard*, law*, regulat*",
  "institution*, wto, un, united nations, organi*",
  "market*, brussels effect, purchasing power, gdp");
R("12.comp.3", "nato, collective, multilateral security, bilateral*, ambigu*, unclear, quad",
  "china*, chinese, beijing & power*, threat*, rise*, rising, strong*, dominan*, militar*, superpower*, coerc*, formidab*, econom*");
R("12.comp.4", "half, output, econom*, militar*, defen*, dominan*, spend*, superpower*, formidab* & china*, chinese",
  "check*, strong us, strong america*, powerful us, powerful america*, deterren*, need* the us, need* america*, rely on the us, rely on america*, only, counterweight, balanc*",
  "unequal*, imbalanc*, unfair*, accept*, transaction*");
R("12.comp.5", "bilateral*, negotiat*, deal*, no retaliat*, not retaliat*, didn't retaliat*, without retaliat*, immediately, quick*, invest* & asia*, japan*, korea*",
  "countermeasure*, counter measure*, retaliat*, threat*, solidarit*, collective*, anti coercion, refus*, coherent & eu, europe*, brussels");
R("12.comp.6", "hierarch*, on top, top, rank*, superior*, dominan*, exclusive right*, privilege*, unequal*",
  "japan*, mineral*, rare earth*, taiwan*, chip*, tsmc, arizona, stockpil*, favour*, favor*");
R("12.comp.7", "value*, solidarit*, democra*, undercut*, undermin*",
  "deal* with china, trade* away, sell out, abandon*, taiwan, arms sale*, delay*, at their expense, worse position, sacrific*",
  "leverage, trust*, cannot demand, no authority, powerless, little power, depend* on the president, rely on the president");
R("12.comp.8", "welfare, social spend*, social program*, pension* & defen*, militar*, secur*",
  "nato, commitment*, troop* & reduc*, draw*, withdraw*, less, cut*, pull*",
  "unity, unit*, divid*, division*, split*, fragment*, eastern*, baltic*, estonia*, latvia*, lithuania*");
R("12.comp.9", "make the most, unequal*, imbalanc*, accept*, adapt*, power gap, disparit*, best of",
  "europe* & accept*, play by, new rules, washington's rules, us rules, american rules, fading, declin*, comfortable, adapt*");
R("12.summary.0", "asia* & adapt*, accept*, pragmat*, deal*, transactional*",
  "china*, vulnerab*, threat*, peace dividend, regulatory, welfare, nato",
  "deal*, japan*, korea*, taiwan*, invest*, hierarch*, unequal*, tariff*",
  "risk*, limit*, accept*, new rules, play by, fading, worse");

// ───────── VOCABULARY (EN → VI) ─────────
// If a word is not listed here, its rule is built from its Vietnamese gloss in tasks.js
// (each comma-separated part is accepted).
const VOCAB_RULES = {
  "tit-for-tat": "ăn miếng trả miếng, trả đũa qua lại, trả đũa lẫn nhau",
  "concessions": "nhượng bộ, nhân nhượng",
  "belligerent": "hiếu chiến, hung hăng, gây hấn",
  "retaliate": "trả đũa, đáp trả, trả thù",
  "embargo": "cấm vận",
  "dumping (exports)": "bán phá giá, phá giá",
  "backfire": "phản tác dụng, tác dụng ngược, gậy ông đập lưng ông",
  "dither": "do dự, chần chừ, lưỡng lự, chần chờ",
  "recrimination": "đổ lỗi, buộc tội lẫn nhau, chỉ trích lẫn nhau, đổ trách nhiệm",
  "bullish supporters": "ủng hộ & nhiệt thành, nhiệt tình, cuồng nhiệt, mạnh mẽ, nhiệt liệt, hăng hái",
  "cow (cowing an ascendant China)": "khuất phục, đe dọa, đe doạ, uy hiếp, dọa dẫm, doạ dẫm, áp chế",
  "ascendant": "trỗi dậy, đang lên, đi lên, nổi lên, vươn lên",
  "boost deterrence": "răn đe",
  "hubristic": "ngạo mạn, kiêu ngạo, tự phụ, kiêu căng",
  "blow hot and cold": "thất thường, lúc nóng lúc lạnh, không nhất quán, thay đổi liên tục",
  "studied ambiguity": "mập mờ, mơ hồ & chủ đích, chủ ý, cố ý, cố tình, có tính toán",
  "hidebound": "bảo thủ, thủ cựu, cứng nhắc",
  "lucrative rebuilding contracts": "tái thiết, xây dựng lại & béo bở, sinh lời, lợi nhuận, hời, giá trị cao",
  "upheaval": "biến động, xáo trộn, hỗn loạn, chấn động, biến cố",
  "shut itself off": "khép mình, khép kín, cô lập, đóng cửa",
  "loth (to step in)": "ngần ngại, miễn cưỡng, không muốn, lưỡng lự, e ngại",
  "procurement (defense procurement)": "mua sắm, thu mua",
  "interoperability": "tương tác, tương thích, phối hợp",
  "burden-sharing": "chia sẻ, san sẻ & gánh nặng, trách nhiệm, chi phí",
  "dual-use technology": "lưỡng dụng",
  "lapsed (a lapsed treaty)": "hết hiệu lực, hết hạn, mất hiệu lực",
  "stand-off": "đối đầu, giằng co",
  "to be in the offing": "sắp xảy ra, chực chờ, sắp diễn ra, sắp tới, nguy cơ, cận kề",
  "warhead": "đầu đạn",
  "utmost restraint": "kiềm chế",
  "make common cause": "cùng phe, chung mục đích, mục đích chung, liên kết, hợp sức, chung tay, bắt tay, liên minh",
  "launch on warning": "phóng, phản công, đáp trả & cảnh báo, phát hiện",
  "retaliatory strikes": "đáp trả, trả đũa",
  "all-out nuclear war": "toàn diện, tổng lực, quy mô lớn, toàn bộ",
  "rule out": "loại trừ, gạt bỏ, bác bỏ, loại bỏ",
  "inflict devastating damage": "thiệt hại, tổn thất, tàn phá & thảm khốc, nặng nề, tàn khốc, khủng khiếp, nghiêm trọng, hủy diệt",
  "nuclear triad": "bộ ba hạt nhân, tam giác hạt nhân",
  "counterbalance": "đối trọng, cân bằng",
  "red tape": "thủ tục, quan liêu, rườm rà, giấy tờ",
  "streamline (procedures)": "tinh giản, đơn giản hóa, đơn giản hoá, hợp lý hóa, hợp lý hoá, tối giản, rút gọn",
  "insolvency": "mất khả năng thanh toán, vỡ nợ, phá sản, không có khả năng thanh toán",
  "single market": "thị trường chung, thị trường thống nhất, thị trường đơn nhất, thị trường duy nhất",
  "encrypted apps": "mã hóa, mã hoá",
  "contraband": "hàng cấm, hàng lậu, buôn lậu, quốc cấm",
  "ransoms": "tiền chuộc",
  "illicit earnings": "bất chính, bất hợp pháp, phi pháp, tiền bẩn",
  "ransomware": "tống tiền",
  "launder their ill-gotten gains": "rửa tiền",
  "synthetic drugs": "ma túy, ma tuý & tổng hợp",
  "polycrime": "đa lĩnh vực, nhiều lĩnh vực, đa ngành, nhiều loại tội phạm, đa dạng",
  "pirated software": "phần mềm & lậu, bản quyền, crack, bẻ khóa, bẻ khoá",
  "diasporas": "di cư, kiều bào, hải ngoại, cộng đồng người",
  "call the shots": "kiểm soát, nắm quyền, quyết định, chi phối, cầm trịch",
  "perimeter mindset": "cục bộ, khép kín, biên giới",
  "netherworld": "thế giới ngầm, giới ngầm, xã hội đen",
  "arrears (budget arrears)": "nợ",
  "deadlocked (Security Council)": "bế tắc, tê liệt, đình trệ, không lối thoát",
  "hegemonism": "bá quyền, bá chủ",
  "multilateralism": "đa phương",
  "stagflation": "đình trệ, đình lạm, đình đốn",
  "spot market": "giao ngay, tức thời",
  "remittances": "kiều hối, tiền gửi về",
  "strategic reserves": "dự trữ",
  "interdependence": "phụ thuộc lẫn nhau, tùy thuộc lẫn nhau, tuỳ thuộc lẫn nhau, phụ thuộc qua lại, tương thuộc",
  "panacea": "bách bệnh, thần dược, vạn năng",
  "brinkmanship": "miệng hố, bờ vực",
  "autarky": "tự cung tự cấp, tự lực, tự chủ kinh tế",
  "coveted (vaccines)": "săn đón, khao khát, thèm muốn, ưa chuộng, mong muốn, săn lùng",
  "minilateral": "tiểu đa phương",
  "capitalised on the void": "khoảng trống & tận dụng, lợi dụng, tranh thủ, chớp",
  "agency (recipient agency)": "chủ động, tự quyết, tự chủ",
  "procure": "mua",
  "subsidised": "trợ giá, trợ cấp, bao cấp",
  "resurgence": "trỗi dậy, hồi sinh, phục hồi, tái xuất, sống lại",
  "stronghold": "thành trì, thành lũy, thành luỹ, pháo đài, địa bàn",
  "single-source orders": "một nguồn, nguồn duy nhất, một nhà cung cấp",
  "strategic ambiguity": "mơ hồ, mập mờ",
  "welfare state": "phúc lợi",
  "unilateralism": "đơn phương",
  "transactionalism": "giao dịch, đổi chác, thực dụng, có đi có lại, mặc cả"
};

// ───────── matching engine ─────────
function normalizeText(s) {
  return String(s || "").toLowerCase()
    .replace(/đ/g, "d").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[’'`]s\b/g, "")                     // possessive: NATO's → nato
    .replace(/[’'`]/g, "")
    .replace(/(\d)[,.](\d{3})(?!\d)/g, "$1$2")     // 1,000 → 1000
    .replace(/[^a-z0-9*~]+/g, " ")
    .trim();
}

const _ruleCache = {};
function compileRule(rule) {
  if (_ruleCache[rule]) return _ruleCache[rule];
  let need = 0, body = rule;
  const m = body.match(/^\s*(\d+)\/(.*)$/);
  if (m) { need = +m[1]; body = m[2]; }
  const groups = body.split("&").map((g) => g.split(",").map((alt) => {
    const words = normalizeText(alt).replace(/\*/g, " * ").replace(/~/g, " ~ ").split(" ").filter(Boolean);
    let re = "", prevWord = false;
    for (const w of words) {
      if (w === "*") { re += "[a-z0-9]*"; continue; }
      if (w === "~") { re += "(?: [a-z0-9]+){0,3}"; prevWord = true; continue; }
      re += (prevWord ? " " : "") + w;
      prevWord = true;
    }
    return re ? new RegExp("(?:^| )" + re + "(?= |$)") : null;
  }).filter(Boolean));
  const compiled = { need: need || groups.length, groups };
  _ruleCache[rule] = compiled;
  return compiled;
}

function ruleMatches(normAnswer, rule) {
  const c = compileRule(rule);
  const hits = c.groups.filter((alts) => alts.some((re) => re.test(normAnswer))).length;
  return hits >= c.need;
}

function vocabRule(td) {
  if (VOCAB_RULES[td.q]) return VOCAB_RULES[td.q];
  return td.model.replace(/[()]/g, ",");
}

// Returns an array of 0/1, one per key point of the task.
function autoMark(ref, td, answer) {
  const text = normalizeText(answer);
  if (!text) return td.keys.map(() => 0);
  let rules;
  if (ref.t === "vocab") rules = [vocabRule(td)];
  else rules = RULES[ref.t === "summary" ? `${ref.u}.summary.0` : `${ref.u}.${ref.t}.${ref.k}`] || [];
  return td.keys.map((_, i) => (rules[i] && ruleMatches(text, rules[i]) ? 1 : 0));
}

if (typeof module !== "undefined") module.exports = { RULES, VOCAB_RULES, autoMark, normalizeText, ruleMatches };
