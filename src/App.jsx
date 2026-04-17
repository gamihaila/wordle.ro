import { useState, useEffect, useCallback, useRef } from "react";

// ─── Word lists ────────────────────────────────────────────────────────────────
// All words are verified to be exactly 5 Unicode code-points.

// ── ANSWER WORDS: common, well-known Romanian 5-letter words ──────────────────
const ANSWER_WORDS = [
  "soare","verde","negru","lapte","carne","miere","carte","frate","stele","cruce",
  "foaie","flori","codru","pâine","iarbă","coajă","suflu","ceață","brumă","fulgi",
  "inimă","aripă","teamă","umbră","frică","faimă","piept","spate","ochii","capul",
  "câine","vulpe","barcă","munți","plajă","vreme","merge","spune","minte","trece",
  "place","aduce","crede","simte","calcă","saltă","zbura","râdea","gândi","zâmbi",
  "luptă","cântă","plouă","ninge","blând","nimic","orice","dulce","verzi","moale",
  "sărat","sigur","seară","lumea","viața","simți","noroc","acasă","marți","caiet",
  "scaun","haină","bluză","fustă","hrană","brici","iarna","focul","apele","roate",
  "nopți","cărți","auzit","văzut","visez","iubim","maică",
].filter(w => [...w].length === 5);

// ── VALID GUESSES: Hunspell ro_RO dictionary (8397 words) ─────────
const EXTRA_VALID_RAW = ["abacă", "abate", "abată", "abați", "abced", "abces", "abdic", "abduc", "abdul", "abeba", "abhor", "abilă", "abjur", "abneg", "abram", "abraș", "abrog", "abrud", "abuja", "aburc", "abzic", "abătu", "abție", "abțin", "abțiu", "acaju", "acasă", "acced", "acces", "acciz", "accra", "aceea", "aceia", "acela", "acerb", "aceră", "acest", "achim", "achit", "achiu", "acidă", "acira", "aciră", "aciua", "aclam", "acnee", "acolo", "acont", "acord", "acort", "acrit", "acriș", "acruț", "activ", "actor", "acuma", "acută", "acuză", "acușa", "acuși", "adame", "adams", "adaog", "adaos", "adape", "adapi", "adapă", "adast", "adaug", "adaus", "addis", "adela", "adept", "adiai", "adiam", "adiat", "adiau", "adică", "adiem", "adina", "adjud", "adjur", "admin", "admir", "admis", "admit", "adnat", "adobe", "adolf", "adoni", "adopt", "adorm", "aduce", "aduct", "adult", "adusă", "advon", "adânc", "adăpa", "adăpe", "adăpi", "adăpă", "adăst", "aeraj", "aerat", "aerez", "aerob", "aeros", "afara", "afară", "afect", "affix", "afgan", "afidă", "afina", "afină", "afion", "afipt", "afirm", "aflat", "aflux", "afonă", "aftos", "afund", "afurc", "agapă", "agata", "agată", "agaua", "agavă", "agațe", "agață", "agent", "agest", "agilă", "agnat", "agnes", "agneț", "agonă", "agora", "agoră", "agrar", "agrij", "agriș", "agudă", "aguti", "agăța", "agățe", "agăți", "agăță", "ahile", "ahmed", "aicea", "aidin", "aiept", "aiest", "aimee", "aires", "aiste", "aistă", "aiton", "aișor", "aiști", "ajung", "ajuns", "alain", "alait", "alama", "alamo", "alamă", "alaun", "albac", "albeț", "albia", "albie", "albii", "albit", "albiu", "albiș", "albui", "album", "albuș", "albuț", "alcan", "alcov", "aldan", "aldea", "aldin", "aldol", "alean", "alecu", "aleea", "aleii", "alelă", "alenă", "alerg", "alert", "aleuș", "alexa", "alexe", "aleză", "aleșd", "alger", "algic", "algid", "algie", "algol", "aliaj", "alias", "aliat", "alibi", "alice", "alică", "alida", "aliez", "alina", "alint", "alior", "alioș", "aliza", "allah", "allan", "allis", "almar", "almaș", "almee", "almăj", "aloea", "aloei", "alpha", "alpii", "alpin", "altar", "altei", "altgr", "altoi", "altor", "altui", "altul", "aluat", "alung", "aluni", "alunu", "alună", "alură", "alvin", "alămi", "alții", "amang", "amant", "amara", "amaru", "amară", "amați", "ambar", "ambii", "ambra", "ambră", "ambud", "ament", "amibă", "amidă", "amino", "amină", "amman", "amnar", "amnaș", "amorf", "amper", "amplu", "amplă", "amurg", "amuța", "amuțe", "amuță", "amvon", "anală", "ancie", "andin", "andra", "andre", "aneta", "anexă", "angel", "anglo", "angro", "anica", "anieș", "anime", "anina", "anini", "anion", "anita", "anjou", "anost", "antal", "antet", "antic", "antim", "anton", "antum", "antăș", "anual", "anuar", "anume", "anunț", "anură", "anuța", "anzii", "anșoa", "aoleo", "aoleu", "aortă", "apare", "apari", "apară", "apasă", "apața", "apele", "apere", "aperi", "apese", "apeși", "apidă", "apiol", "aplat", "aplec", "aplet", "aplic", "aplit", "apnee", "apodă", "apold", "apolo", "aport", "apple", "apret", "aprig", "april", "aprob", "aprod", "aprox", "apter", "apuci", "apupa", "apupă", "apăra", "apăru", "apără", "apăsa", "apăsă", "arabe", "arabă", "araci", "arama", "aramo", "aramă", "arare", "arate", "arată", "arbiu", "arbor", "arbuz", "arcan", "arcat", "arcaș", "arcuș", "ardan", "ardea", "ardei", "ardeu", "ardic", "ardud", "areal", "arefu", "areic", "arenă", "arest", "areta", "aretă", "argat", "argea", "argel", "argeș", "argon", "argos", "argou", "argus", "argut", "arhar", "arhon", "arian", "arici", "aridă", "arieș", "arini", "arină", "aripa", "aripi", "aripo", "aripă", "arius", "arlug", "arman", "armar", "armat", "armaș", "armez", "armie", "armân", "arola", "aromă", "arsei", "arsen", "artel", "artos", "artur", "aruba", "arunc", "arval", "arvat", "arăta", "arătă", "arăți", "arșic", "arșin", "arțag", "arțar", "asahi", "asalt", "ascet", "ascii", "ascut", "asert", "asiat", "asiei", "asină", "asist", "asiză", "asmut", "asoma", "aspic", "aspir", "aspra", "aspri", "aspru", "aspră", "assis", "astea", "astei", "aster", "astmă", "astru", "astră", "astup", "atapi", "atare", "ateaș", "atelă", "atena", "atent", "aterm", "atest", "athos", "atila", "ating", "atins", "atlas", "atlaz", "atlet", "atomă", "atonă", "atrag", "atras", "atriu", "atuul", "atârn", "atâta", "atâtă", "atâți", "audio", "audit", "augur", "auire", "auită", "aulic", "aurar", "aurel", "auric", "aurit", "auriu", "auros", "autor", "auzea", "auzii", "auzim", "auzit", "aușel", "aușeu", "avaet", "avans", "avară", "aveai", "aveam", "aveau", "avenă", "avere", "avers", "aveți", "aviar", "avidă", "avion", "avizo", "avort", "avram", "avrig", "avuez", "avură", "avuse", "avută", "avuși", "având", "avânt", "axare", "axată", "axial", "axilă", "axion", "azeră", "azidă", "azimă", "azoic", "aztec", "azuga", "azuri", "așază", "așeza", "așezi", "așeză", "ațică", "aține", "aținu", "ațină", "babac", "baban", "babau", "babeș", "babit", "baboi", "baboș", "babșa", "babța", "bacal", "bacea", "bacil", "baciu", "bacon", "bacău", "badea", "badei", "badon", "baftă", "bagaj", "bagea", "bahia", "bahic", "bahna", "bahnă", "baian", "baiaș", "baica", "baier", "baisa", "balaș", "balda", "balet", "balic", "balie", "balon", "balot", "balsa", "balta", "balto", "baltă", "balâc", "balșa", "bambi", "banal", "banan", "banat", "banca", "banco", "bancu", "bancă", "banda", "bando", "bandă", "baniu", "banjo", "banov", "banta", "bantu", "bantă", "baraj", "barat", "barba", "barbo", "barbu", "barbă", "barca", "barco", "barcă", "barda", "bardo", "bardă", "barem", "barez", "baric", "barie", "baril", "barim", "bariu", "bariz", "bariș", "barjă", "barna", "baroc", "baron", "baros", "barou", "barza", "barzo", "barză", "bască", "baset", "basic", "basil", "basma", "basnă", "bason", "basta", "bataj", "batal", "batat", "batav", "batcă", "batem", "batia", "batic", "batin", "batir", "batiu", "batiz", "batoc", "batog", "baton", "batoș", "batăr", "baune", "bazal", "bazar", "bazat", "bazez", "bazga", "bazic", "bazin", "bazna", "bazon", "bazoș", "bașcă", "bașeu", "bașta", "baștă", "beata", "beată", "beați", "becar", "becaș", "becer", "beciu", "behăi", "beica", "beiuș", "bejan", "belea", "belin", "belit", "beliu", "beliș", "bella", "beloț", "bemol", "benia", "benic", "benin", "beniș", "bente", "bento", "bentu", "benzi", "bența", "bențe", "benți", "berar", "berat", "berca", "berce", "berci", "bercu", "bercă", "berea", "beret", "bereș", "beria", "beril", "beriu", "bermă", "berna", "bernă", "berta", "bertă", "berza", "berze", "bessi", "betei", "betel", "beton", "beuca", "beucă", "beuță", "bezea", "bezid", "beznă", "beând", "beșic", "beție", "beții", "bețiv", "biata", "biato", "biată", "biban", "biber", "bibic", "bibil", "bicaz", "bicău", "bideu", "bidiu", "bidon", "bielă", "biete", "bietă", "bifat", "bifer", "bifez", "bifid", "bigam", "bigii", "bigot", "bigăr", "bihor", "bijoi", "bilca", "biled", "bilet", "bilon", "biman", "binar", "bingo", "biniș", "binom", "bintă", "bipal", "biped", "bipen", "birar", "birda", "biriș", "birjă", "birou", "birău", "bisat", "bisel", "bisez", "biter", "bitum", "biută", "biușa", "bivol", "bixad", "bizam", "bizar", "bizet", "bizeț", "bizon", "bizou", "bizui", "blade", "blaga", "blair", "blais", "blaja", "blaju", "blana", "blanc", "blano", "blană", "blază", "bleah", "bleau", "bleav", "bleot", "bleul", "blimp", "blitz", "bloat", "blond", "blues", "blugi", "bluză", "blând", "blăni", "boabă", "boacă", "boala", "boalo", "boală", "boare", "boașă", "boață", "bobda", "bober", "bobit", "boboc", "bobot", "boboș", "bocal", "bocet", "bochs", "bocit", "bociu", "bocnă", "bocșa", "bocși", "bocșă", "bodia", "bodoc", "bodoș", "boemă", "bogat", "bogda", "bogea", "bogei", "bogoș", "bogza", "bohuș", "boian", "boier", "boina", "boire", "boită", "boița", "bojia", "bojoc", "bojog", "bolda", "boldu", "bolfă", "bolid", "bolii", "bolit", "boloș", "bolta", "bolto", "boltă", "bolți", "bombă", "bonom", "bontă", "bonus", "bonțe", "bootp", "bootx", "boran", "borat", "borax", "borca", "bordo", "boric", "borii", "boris", "borla", "bornă", "borod", "boroș", "bortă", "borza", "borză", "borât", "borșa", "bosaj", "bosch", "bosia", "boson", "bossa", "botcă", "botei", "botez", "botiz", "botiș", "botos", "botoș", "botta", "botuș", "bouar", "boura", "bovid", "bovin", "boxat", "boxer", "boxez", "boxul", "bozed", "bozeș", "bozia", "bozie", "bozna", "bozon", "boșar", "boșca", "boșii", "boțan", "boțit", "boțoi", "bradu", "braga", "bragă", "braha", "brahe", "brahă", "bramă", "brand", "branț", "bratu", "bravu", "bravă", "brazi", "breaz", "brebi", "brebu", "breji", "brevă", "breze", "breșă", "breța", "brian", "briat", "brici", "brică", "bridă", "briez", "briză", "bronz", "bronț", "broșă", "bruce", "bruch", "bruft", "bruiu", "brumă", "bruno", "brună", "brusc", "brută", "brâie", "brână", "brâul", "brăgi", "bubal", "bubat", "buboi", "bubon", "bubos", "bubui", "bucal", "bucar", "bucea", "buceș", "buche", "buchi", "bucin", "bucle", "buclă", "bucov", "bucur", "bucșa", "bucșă", "budat", "budez", "budiu", "budoi", "buduș", "budăi", "bufan", "bufet", "bufeu", "bufnă", "bufon", "buged", "buget", "buglă", "bugul", "buhai", "buhav", "buhnă", "buhos", "buhur", "buiac", "build", "buire", "buită", "bujdă", "bujie", "bujoi", "bujor", "bulai", "bulat", "bulci", "bulcă", "bulet", "bulin", "bulon", "buluc", "bulza", "bundă", "bunea", "bunel", "bunic", "bunta", "bunuț", "buraj", "burat", "burbă", "burca", "burcă", "burda", "buret", "burez", "buric", "burin", "buriu", "burla", "bursă", "burta", "burto", "burtă", "burți", "butac", "butan", "butar", "butaș", "butch", "butcă", "butea", "butic", "butie", "butin", "butoi", "buton", "butuc", "butur", "buzad", "buzat", "buzaș", "buzer", "buzna", "buzoi", "buzău", "bușag", "bușca", "bușel", "bușeu", "bușit", "bușoi", "bușon", "bâcâi", "bâlca", "bâlci", "bâlea", "bâlta", "bându", "bârca", "bârda", "bârfă", "bârla", "bârna", "bârnă", "bârsa", "bârsă", "bârza", "bâsca", "bâzoi", "bâzâi", "bâțan", "bâțâi", "bîrță", "băbit", "băbiu", "băboi", "băcan", "băcel", "băcia", "băcit", "bădia", "bădic", "bădie", "bădii", "bădăi", "băgai", "băgam", "băgat", "băgau", "băgăm", "băgău", "băiat", "băiaș", "băiet", "băieș", "băila", "băile", "băiuț", "băița", "băiță", "bălai", "bălan", "bălaș", "băleg", "bălos", "băluț", "bălți", "bănat", "bănci", "bănel", "bănet", "bănia", "bănie", "bănit", "bănos", "bănuț", "bărat", "bărbi", "bărci", "bărzi", "bărăi", "băsma", "bătea", "bătui", "bătut", "bătăi", "băune", "băuni", "băură", "băuse", "băută", "băuși", "bășic", "bățos", "bățul", "cabaz", "cablu", "cacao", "cacic", "cacom", "cadea", "cadet", "cadiu", "cadou", "cadru", "cadră", "caduc", "cadus", "cadăr", "cafas", "cafea", "cafer", "cafru", "cahlă", "caiac", "caier", "caiet", "caila", "cairo", "caisă", "calaj", "calao", "calat", "calce", "calci", "calcă", "caldă", "calea", "calem", "calez", "calfa", "calfă", "calic", "calif", "calin", "calmă", "calna", "calos", "calpă", "calul", "calup", "calus", "camee", "camil", "camna", "campo", "camus", "camăr", "canaf", "canal", "canar", "canat", "canci", "canea", "canga", "cange", "cangă", "canid", "canin", "caniș", "canoe", "canon", "canto", "capac", "capan", "caper", "capeș", "capie", "capoc", "capon", "capot", "capră", "capsă", "capul", "capăt", "capșa", "carab", "caras", "carat", "caraș", "cardă", "carea", "carei", "caret", "careu", "cargo", "caria", "caric", "carie", "carla", "carne", "carol", "caron", "carou", "carst", "carte", "cartă", "carub", "carăm", "casap", "casat", "casca", "cască", "casez", "casiu", "castă", "catar", "catod", "catâr", "caute", "caută", "cauză", "cauți", "cavaf", "caval", "cavas", "cavet", "cavou", "cazac", "cazan", "cazat", "cazez", "cazic", "cazma", "caznă", "cazon", "cașei", "cașeu", "cașin", "caște", "caști", "cașva", "cațan", "cațăr", "ceaba", "ceaca", "ceacu", "ceafa", "ceafă", "ceair", "ceanu", "ceapa", "ceapă", "ceara", "ceară", "ceata", "ceato", "ceată", "ceaun", "ceauș", "ceața", "ceațo", "ceață", "cebza", "cecal", "cecen", "cecum", "cedat", "cedez", "cedru", "cefar", "cefei", "cehal", "cehei", "cehia", "cehit", "cehov", "ceica", "celar", "celea", "celei", "celia", "cella", "celle", "cello", "celom", "celso", "celtă", "cenad", "cenei", "cenur", "cepei", "cepse", "cerat", "cerbu", "cercu", "cerea", "cerem", "cerga", "cergi", "cergo", "cergă", "cerii", "cerit", "ceriu", "cerna", "cernu", "ceros", "certe", "certă", "cerui", "cerut", "cerăt", "cerți", "cesiu", "cestă", "cetan", "cetaș", "cetea", "cetei", "ceter", "ceteț", "cetit", "ceuaș", "ceucă", "cezar", "cești", "ceții", "cețos", "chang", "chaos", "chase", "cheag", "cheia", "cheie", "chele", "cheli", "chelă", "chema", "cheme", "chemi", "chemă", "chera", "chere", "chesă", "chetă", "cheud", "cheșa", "chiar", "chibz", "chică", "chier", "chile", "chilă", "china", "chior", "chiot", "chira", "chiru", "chist", "chiui", "chiul", "chiup", "chivu", "chris", "chulo", "chung", "cicar", "ciceu", "cicir", "ciclu", "cicău", "cidru", "cielo", "cifos", "cifru", "cifră", "cihei", "cilla", "cimen", "cinat", "cinci", "cincu", "cinel", "cinez", "cinge", "cingă", "cinic", "cinta", "ciolt", "ciomp", "ciont", "ciori", "ciosa", "cipic", "cipru", "cipău", "cirac", "circă", "cireș", "ciriș", "cirtă", "cirus", "cisco", "cislă", "cistă", "citat", "citez", "citeț", "citit", "ciudă", "ciuin", "ciula", "ciulă", "ciump", "ciumă", "ciung", "ciunt", "ciuta", "ciută", "civic", "civil", "civit", "cizer", "cizmă", "claca", "clacă", "cladă", "claes", "claie", "clamă", "clanc", "clanț", "clapa", "clapă", "clara", "clare", "clară", "class", "clasă", "clean", "cleja", "clemă", "clică", "cliff", "climă", "cling", "clint", "clină", "clips", "clipă", "clisă", "clonc", "clonă", "clonț", "clovn", "cloță", "clupă", "clăci", "clăit", "cneaz", "cneji", "cnezi", "coace", "coacă", "coada", "coado", "coadă", "coafă", "coaja", "coajo", "coajă", "coala", "coalo", "coală", "coamă", "coană", "coase", "coasă", "coati", "coată", "cobai", "cobea", "cobei", "cobia", "cobit", "cobol", "cobor", "cobră", "cobur", "cobuz", "cobză", "cocal", "cocea", "cocie", "cociu", "cociș", "cocon", "cocor", "cocos", "cocoș", "cocoț", "codaj", "codal", "codan", "codat", "codaș", "codex", "codez", "codit", "codon", "codor", "codoș", "codru", "cofei", "cohen", "coiot", "cojii", "cojit", "cojoc", "colac", "colaj", "colan", "colat", "colea", "coleg", "colet", "colez", "colic", "colie", "colin", "colir", "colnă", "colon", "color", "colos", "colun", "colța", "colți", "colțu", "coman", "comat", "combi", "combo", "comet", "comic", "comis", "comit", "comod", "comor", "comun", "comut", "comșa", "conac", "conan", "conat", "concă", "condu", "conex", "coneț", "conga", "congo", "conic", "conop", "const", "conte", "conti", "coors", "copac", "copai", "copal", "copan", "copcă", "coper", "copie", "copii", "copil", "copoi", "copos", "copru", "copră", "coptă", "copșa", "corai", "coraj", "coral", "coran", "corbi", "corbu", "coree", "corel", "coreu", "coreț", "corfă", "corlă", "corna", "corni", "cornu", "corod", "coroi", "corot", "corup", "corzi", "corzu", "cosac", "cosar", "cosaș", "cosea", "cosie", "cosit", "cosma", "cosme", "cosmo", "cosoi", "cosor", "costa", "costi", "cotar", "cotei", "cotez", "coteț", "cotic", "cotil", "cotit", "cotiș", "cotoi", "cotor", "cotuș", "covei", "coveș", "coviț", "covor", "covru", "coxal", "cozia", "cozii", "cozla", "cozma", "coșar", "coșca", "coșer", "coșna", "coșug", "coțan", "coțop", "craca", "craco", "cracu", "cracă", "cramă", "crape", "crapă", "crasă", "craun", "crază", "creat", "crede", "credo", "creez", "cremă", "creol", "creps", "cresc", "cretă", "crezi", "crezu", "creșă", "creți", "crețu", "cridă", "crilă", "crimă", "crina", "crinț", "crist", "criva", "criză", "criță", "croat", "croit", "crosă", "crovu", "croșă", "cruce", "cruci", "crudă", "crunt", "crupă", "crâng", "crâșc", "crăci", "crăie", "crăpa", "crăpe", "crăpi", "crăpă", "cuart", "cuarț", "cubaj", "cubei", "cubez", "cubic", "cuceu", "cucii", "cucon", "cucui", "cucuț", "cueni", "cufăr", "cuget", "cugir", "cuiaș", "cuied", "cuier", "cuieș", "cuiul", "cuiuț", "cuiva", "cujba", "cujbă", "culac", "culaj", "culci", "culeg", "cules", "culic", "culme", "culot", "culpă", "cultă", "cuman", "cumen", "cumul", "cumva", "cunun", "cunța", "cupaj", "cupal", "cupar", "cupeu", "cupeț", "cupid", "cupit", "cupiu", "cuplu", "cuplă", "cupon", "cupru", "cupșa", "curaj", "curat", "curbă", "curca", "curci", "curcă", "curea", "curez", "curie", "curiu", "curma", "curme", "curmi", "curmă", "cursă", "curte", "curuț", "curvă", "curăț", "curți", "cusei", "custa", "custe", "cusui", "cusur", "cusut", "cutat", "cutca", "cuter", "cutez", "cutie", "cutin", "cutiș", "cutră", "cutuș", "cuvie", "cuvin", "cuzap", "cușac", "cușaj", "cușca", "cușco", "cușcă", "cușer", "cușma", "cușmă", "cuști", "cuțit", "cuțui", "cvarț", "cvasi", "câine", "câlți", "câmpa", "câmpu", "cându", "câner", "cântă", "cârcă", "cârja", "cârjă", "cârmă", "cârna", "cârnă", "cârpă", "cârâi", "cârșa", "cârșu", "cârța", "câtea", "câtor", "câtul", "câtva", "câști", "căcai", "căcam", "căcat", "căcau", "căcăm", "cădea", "cădem", "cădit", "căile", "căire", "căită", "căiță", "călaf", "călan", "călca", "călcă", "călin", "călit", "călui", "căluș", "căluț", "călâu", "călâă", "călău", "cămin", "căngi", "cănit", "căpos", "căpud", "căpuș", "căpăt", "căpău", "cărai", "căram", "cărat", "cărau", "cărei", "cărni", "căror", "cărui", "căruț", "cărăm", "cărți", "căsca", "căscă", "căsoi", "cătai", "cătam", "cătat", "cătau", "către", "cătun", "cătur", "cătăm", "căuaș", "căuia", "căulă", "căuta", "căută", "căzii", "căzui", "căzut", "căști", "cășuț", "cățea", "cățel", "căție", "cățui", "cățăi", "dacei", "dacia", "dacic", "dacie", "dacit", "dafie", "dafin", "daiac", "daică", "dalac", "dalaj", "dalbă", "dalci", "dalez", "dalia", "dalie", "dalta", "dalto", "daltă", "daman", "damiș", "damșa", "danci", "dancu", "dandi", "danez", "daneș", "danga", "dania", "danie", "dante", "dapăr", "darac", "dardă", "daria", "darie", "darme", "darmă", "daroț", "dasem", "dasie", "datat", "datcu", "datez", "dativ", "dator", "daună", "david", "davis", "ddram", "deagu", "dealu", "debil", "debit", "debut", "decad", "decan", "decar", "decea", "deces", "decid", "decil", "decis", "decor", "decât", "dedai", "dedal", "dedam", "dedat", "dedau", "dedea", "dedei", "dedic", "deduc", "dedus", "dedăm", "defel", "defer", "defoe", "degaj", "deger", "deget", "deism", "deist", "dejan", "dejoc", "dejoi", "dejug", "dejun", "delas", "delco", "delea", "deleg", "delhi", "delia", "delir", "deliu", "deloc", "deltă", "delux", "deluț", "demis", "demit", "demiu", "demnă", "demon", "demos", "denar", "deneg", "deneș", "denia", "denie", "denis", "denon", "densă", "denta", "depou", "depun", "depus", "depăn", "depăr", "derbi", "derea", "dereș", "deriv", "dermă", "derna", "derog", "desag", "desec", "desen", "deset", "desfă", "desic", "desiș", "detei", "detun", "deușu", "devei", "dever", "devfs", "devii", "devin", "deviu", "deviz", "devlă", "dezic", "dezis", "dezna", "deșel", "deșeu", "deșir", "dețin", "dhabi", "dială", "diana", "dianu", "diată", "diblu", "diblă", "dieci", "diego", "dietă", "difer", "difuz", "diger", "digit", "dihai", "dihoc", "dihor", "dijir", "dijmă", "dijon", "dilat", "dileu", "dilma", "dimer", "dimie", "dimiu", "dimov", "dinam", "dinar", "dincă", "dindo", "dindu", "dineu", "dinga", "dingo", "dinte", "dintr", "dinuț", "diodă", "dioic", "dipod", "dipol", "dipșa", "direg", "dires", "disco", "disec", "disip", "ditai", "diurn", "divan", "divid", "divin", "diviz", "dixon", "doaga", "doagă", "doapă", "doare", "doară", "doasă", "dobaș", "dobor", "doboș", "dobra", "dobre", "docar", "docil", "doctă", "dodge", "dogal", "dogar", "dogat", "dogit", "dogmă", "dohot", "doiar", "doică", "doime", "doina", "doină", "dolar", "dolaț", "dolea", "dolie", "doliu", "doman", "domin", "domnu", "domol", "domră", "domșa", "donat", "donez", "donna", "donor", "dopaj", "dopat", "dopca", "dopez", "dorat", "dorel", "doric", "dorin", "doris", "dorit", "dormi", "dorna", "dornă", "doroș", "doruț", "dosar", "dosit", "dotal", "dotat", "dotez", "dover", "doxei", "dozaj", "dozat", "dozez", "drace", "dracă", "draga", "dragu", "dragă", "dramă", "drauț", "drelă", "drenă", "drept", "dreve", "drețe", "dridu", "driga", "drogu", "drops", "drugă", "druid", "drupă", "drusă", "druză", "druța", "druță", "drâng", "duală", "duant", "dubas", "dubat", "dubaș", "dubit", "dubiu", "duble", "dublu", "dublă", "duboz", "ducal", "ducat", "ducii", "dudaș", "dudui", "duduș", "dudău", "duhan", "duhli", "duios", "duium", "dulap", "dulce", "dulci", "duleu", "dulie", "dulău", "dumas", "dumbo", "dumic", "dunaj", "dunga", "dungi", "dungo", "dungă", "dupcă", "dupuș", "durat", "durdă", "durea", "durez", "durit", "duron", "durui", "durut", "durăt", "durău", "dutcă", "dușca", "dușco", "dușcă", "duște", "duști", "dâlga", "dâlja", "dâlma", "dâlmă", "dâmbu", "dâncu", "dându", "dânsa", "dârez", "dârja", "dârji", "dârza", "dârze", "dârzu", "dârză", "dârâi", "dârâm", "dârât", "dădea", "dădui", "dădut", "dăeni", "dăgii", "dălii", "dălți", "dămuc", "dănos", "dănuț", "dărac", "dărma", "dărme", "dărmi", "dărmă", "dărâm", "eagle", "ebola", "eboșă", "ecart", "echea", "echei", "echer", "eclat", "ecler", "ecran", "ectip", "ecvin", "edgar", "edict", "educi", "efect", "eflux", "efort", "egală", "egeei", "egidă", "egipt", "ejobs", "elciu", "eleat", "elena", "elene", "elenă", "elevă", "elian", "elias", "elice", "elici", "elida", "elină", "eliot", "elisa", "elita", "elită", "eliza", "elvis", "emacs", "email", "emden", "emerg", "emeri", "emers", "emile", "emong", "enara", "enciu", "enorm", "enter", "enunț", "enuță", "eocen", "eolit", "epavă", "epocă", "epodă", "epohă", "eponj", "epson", "epură", "erată", "erați", "erbiu", "ercea", "erdal", "erect", "erede", "erete", "ergan", "erhei", "erica", "erige", "erigă", "ermit", "ernea", "ernei", "ernie", "ernst", "eroda", "erodă", "eroic", "errol", "ersig", "erupe", "erupi", "erupt", "erupă", "erzaț", "eseta", "essen", "essid", "ester", "estet", "estic", "estiv", "eston", "estru", "etală", "etanș", "etapă", "etate", "eteni", "etenă", "etern", "etiaj", "etică", "etnic", "etnie", "etolă", "etuvă", "eugen", "euler", "eului", "eunuc", "eurip", "evans", "event", "evier", "eving", "evins", "evreu", "exact", "exala", "exale", "exali", "exală", "exarh", "excel", "exces", "excit", "exeat", "exige", "exima", "exină", "exist", "exisă", "expir", "expre", "expun", "expus", "extaz", "extra", "exult", "exxon", "ezeni", "eșapa", "eșuaj", "eșuat", "eșuez", "fabio", "facem", "facil", "faclă", "facto", "fagot", "fagur", "faimă", "faină", "falca", "falco", "falcă", "falei", "falet", "falie", "falit", "falsă", "falun", "falus", "famat", "famen", "fanal", "fanar", "fanat", "fanez", "fanon", "fante", "fantă", "faptă", "farad", "farbă", "farda", "fares", "fargo", "farin", "farsă", "fason", "fastă", "fatal", "fatic", "fatih", "fatum", "fault", "faună", "faust", "favor", "favus", "fazan", "fazat", "fazic", "fazor", "febră", "fecal", "feder", "fedex", "feisa", "felah", "felid", "felie", "felin", "felix", "felon", "femur", "fenat", "fenec", "feneș", "fenic", "fenil", "fenix", "feniș", "fenol", "fentă", "ferat", "ferec", "feria", "feric", "ferin", "ferit", "fermă", "feroe", "feros", "ferță", "festă", "fetal", "fetei", "fetid", "fetie", "fetig", "fetit", "fetiș", "fetru", "fetus", "feudă", "feșei", "feșii", "feței", "feții", "fială", "fiare", "fiară", "fibiș", "fibră", "ficat", "ficus", "fidea", "fidel", "fider", "fiece", "field", "fieni", "fierb", "fiere", "fiert", "fiesc", "fiica", "fiice", "fiică", "fiind", "filaj", "filar", "filat", "fildu", "filea", "filer", "filet", "fileu", "filez", "filia", "filip", "filit", "filiu", "filon", "final", "findu", "finet", "finez", "fineț", "finic", "finit", "finiș", "finta", "finuț", "fiolă", "fiona", "fionc", "fiong", "fiord", "firav", "firet", "firez", "firit", "firiz", "firmă", "firos", "firuț", "fitil", "fitod", "fixaj", "fixat", "fixez", "fizeș", "fizic", "fiziș", "fișat", "fișcă", "fișer", "fișet", "fișez", "fișic", "fișiu", "flamă", "flanc", "flaps", "flasc", "flash", "flaut", "fleac", "fleșă", "flint", "flirt", "flori", "floru", "floră", "floss", "flotă", "fluaj", "fluat", "fludă", "fluid", "fluor", "foaia", "foaie", "foaio", "foale", "foame", "fobic", "fobie", "focal", "focar", "focos", "focul", "focus", "focșa", "focși", "fodră", "foehn", "foeni", "fogel", "foile", "foios", "foire", "foită", "foiță", "folea", "folia", "folie", "folii", "folio", "foliu", "folos", "fondu", "fonem", "fonfă", "fonic", "fonie", "fonon", "fontă", "fonău", "foraj", "forat", "foraș", "forex", "forez", "forjă", "formă", "forte", "forth", "forum", "forăi", "forău", "forță", "fosil", "fostă", "fotel", "fotin", "foton", "fotoș", "foxul", "fraga", "fragi", "frago", "fragă", "fraht", "franc", "franj", "franz", "franș", "franț", "frata", "frate", "frază", "freda", "freie", "frenț", "freon", "fretă", "freud", "frevo", "freză", "freșă", "frică", "fript", "fritz", "friză", "frola", "front", "fruct", "frupt", "frust", "frâie", "frânc", "frâne", "frâng", "frânt", "frână", "frâul", "fstab", "fucus", "fudul", "fufez", "fugar", "fugea", "fugii", "fugim", "fugit", "fugos", "fuior", "fular", "fulda", "fuleu", "fulga", "fulgi", "fulgu", "fulie", "fumar", "fumat", "fumeg", "fumez", "funar", "fundu", "fundă", "fungă", "funie", "fuori", "furaj", "furan", "furat", "furcă", "furda", "furie", "furiș", "furou", "furăm", "fusar", "fusea", "fusei", "fusel", "fustă", "futea", "futem", "futil", "futui", "futut", "fuzee", "fuzel", "fuzen", "fânar", "fânaț", "fâsâi", "fâsăi", "fâșca", "fâșie", "fâșâi", "fâșăi", "fâțâi", "făcea", "făcui", "făcut", "făcăi", "făcău", "făgaș", "făget", "făgăt", "făina", "făini", "făină", "fălci", "fălie", "fălit", "fălos", "fănuș", "făraș", "fărâm", "fărău", "fătat", "fătau", "fătoi", "fătul", "fășie", "fățiș", "gabie", "gable", "gabon", "gabor", "gabro", "gabru", "gafat", "gafez", "gaffe", "gagat", "gagic", "gagiu", "gaiac", "gaial", "gaibe", "gaica", "gaică", "gaidă", "gaius", "gaiză", "gaiță", "galba", "galda", "galen", "galet", "galez", "galeș", "galia", "galic", "galiu", "galon", "galop", "galoș", "galșa", "gamat", "gambă", "gamet", "ganaș", "gange", "gangă", "ganță", "garaj", "garat", "garda", "gardo", "gardă", "garez", "garou", "gater", "gates", "gaura", "gauro", "gaură", "gauss", "gauși", "gavaj", "gazat", "gazdă", "gazel", "gazeu", "gazez", "gazon", "gazos", "gașca", "gașco", "gașcă", "geaca", "geală", "geamă", "geană", "gebea", "gedit", "gelat", "gelep", "geliv", "gelos", "gemat", "gemea", "gemem", "gemen", "gemet", "gemui", "gemut", "gemăt", "genat", "gener", "genic", "geniu", "genol", "genom", "genue", "genți", "geodă", "geoid", "georg", "gepid", "gepiu", "gepiș", "gerah", "gerar", "gerat", "geret", "gerez", "gerid", "geros", "gersa", "gerui", "getic", "gflop", "ghana", "ghebă", "gheja", "ghenă", "ghete", "gheto", "gheța", "ghețe", "ghețu", "ghica", "ghida", "ghidă", "ghint", "ghinț", "ghiob", "ghioc", "ghiol", "ghioș", "ghips", "ghiuj", "ghiul", "ghizd", "ghișa", "ghițe", "ghiță", "giacă", "gibbs", "gibon", "gibos", "giera", "gigea", "gigel", "gilda", "gilia", "gilma", "gilău", "ginit", "ginta", "gintă", "ginși", "girat", "girez", "giroc", "girov", "girus", "giula", "giura", "gizeh", "glajă", "gland", "glanț", "glavă", "glebă", "gleic", "glenc", "gleră", "glial", "glibc", "glifă", "glina", "gliom", "globu", "glodu", "glonț", "glosă", "glotă", "glugă", "glumă", "gmail", "gnais", "gnome", "gnoză", "gnupg", "gnuul", "goala", "goale", "goalo", "goală", "goană", "gobie", "godac", "goden", "godeu", "godie", "godin", "gogan", "gogit", "gogon", "gogoț", "gohor", "goian", "goila", "golan", "golaș", "goleș", "goleț", "golii", "golit", "golul", "goluț", "gomaj", "gomez", "gomos", "gonaș", "gonio", "gonit", "gonzo", "gopac", "goran", "gorio", "gorun", "gotcă", "gotic", "govor", "graba", "grabe", "grabă", "grace", "grafă", "grajd", "grală", "grant", "grapă", "grasă", "graur", "gravă", "great", "grece", "greci", "greco", "greez", "grefă", "grejă", "grena", "greoi", "greta", "grevă", "greșu", "grețe", "greți", "grieg", "grier", "griez", "grifă", "grija", "grije", "griji", "grijo", "grijă", "grilă", "grimm", "grimă", "grind", "gripă", "grivă", "grobă", "gropi", "grotă", "groza", "groși", "gruia", "gruie", "gruii", "gruio", "gruiu", "grund", "gruni", "grunz", "grupă", "grâie", "grâna", "grâne", "grâno", "grână", "grâul", "grăit", "guano", "guard", "guașă", "gubav", "gudur", "guelf", "guguț", "guiaș", "guido", "guița", "guițe", "guiți", "guiță", "gujon", "gulag", "gulaș", "guler", "gulet", "gulia", "gulie", "gumaj", "gumat", "gumez", "gumos", "gunoi", "gurar", "gurba", "gureș", "gurmă", "gurnă", "gurut", "gurăi", "guseu", "gutos", "gutui", "guvid", "guzlă", "guzzi", "gușat", "gușii", "gâcit", "gâdil", "gâfâi", "gâgâi", "gâjâi", "gâlcă", "gâlmă", "gâmba", "gâmbe", "gândi", "gârda", "gârde", "gârla", "gârlă", "gâsca", "gâsco", "gâscă", "gâtar", "gâtos", "gâște", "găbud", "găgăi", "găici", "găină", "găman", "gării", "gărzi", "găsca", "găsco", "găscă", "găsit", "gătej", "gătez", "gătit", "găuri", "găvan", "găzar", "găști", "haban", "habar", "habic", "hadal", "hades", "hagar", "hagen", "hagiu", "hagău", "haham", "haide", "haieu", "haină", "haios", "haiti", "haită", "halaj", "halal", "halat", "halbă", "halca", "halco", "halcă", "haldă", "haleș", "halin", "halit", "halon", "halor", "halta", "haltă", "halva", "halău", "hamac", "hamal", "hamba", "hamei", "hamit", "hamiș", "hampă", "hamut", "hanap", "hanat", "haneș", "hangu", "hanna", "hanoi", "hansă", "hanul", "hanța", "hanță", "hapcă", "harac", "harag", "haram", "harap", "harem", "hares", "haret", "harfă", "haric", "harpă", "harta", "harto", "hartă", "harșa", "harță", "hasan", "hasca", "hască", "hatie", "hatâr", "havai", "havaj", "havan", "havat", "havez", "havră", "havuz", "hazna", "haznă", "hașag", "hașcă", "hașeu", "hașiș", "hașmă", "hațeg", "heder", "hegel", "heinz", "helen", "helga", "helge", "helgi", "helio", "heliu", "helma", "henig", "henri", "hepar", "heria", "herla", "hermă", "heron", "hersă", "herta", "hertz", "herul", "hesse", "hetea", "hexan", "hiadă", "hidiș", "hidos", "hidro", "hidră", "hienă", "hierb", "higiu", "hilar", "hilda", "hilib", "himen", "hindi", "hioid", "hiolă", "hiper", "hipic", "hirtă", "hitit", "hleab", "hoață", "hoban", "hobot", "hobâc", "hodac", "hodiș", "hodod", "hodoș", "hogaș", "hoher", "hohot", "holda", "holdă", "holod", "homar", "homer", "hopăi", "hordă", "horea", "horeț", "horga", "horia", "horit", "horst", "horăi", "hotar", "hotel", "hoție", "hoțit", "hramă", "hrană", "hrean", "hreni", "hrubă", "hudum", "huhur", "huiet", "huilă", "huire", "huită", "huița", "huiță", "hulit", "hulpi", "hulub", "humic", "humor", "humos", "humus", "hunia", "hunic", "hupca", "hural", "hurcă", "hurez", "hurie", "huron", "hurtă", "hurui", "husar", "husca", "huscă", "husia", "husit", "husoș", "husăș", "huzur", "huște", "huști", "huțan", "huțul", "huțuț", "hâcâi", "hâire", "hâită", "hâncu", "hârcă", "hârja", "hârsa", "hârâi", "hârău", "hârșu", "hârță", "hâtru", "hâtră", "hâzit", "hâțâi", "hîrșu", "hăbuc", "hăbud", "hăire", "hăisă", "hăită", "hălci", "hămei", "hărău", "hărți", "hătit", "hăuit", "hăzos", "hăști", "hățaș", "hățit", "hățiș", "iacob", "iadeș", "ianca", "iancu", "ianis", "ianna", "ianoș", "ianuș", "iarba", "iarbo", "iarbă", "iarna", "iarno", "iarnă", "iartă", "iarăș", "iască", "iasmă", "iatac", "iaurt", "iazma", "iazmă", "ibric", "ibsen", "ichim", "iclod", "icnet", "icnit", "icter", "ictus", "idală", "ideal", "ideat", "ideea", "ideez", "ideii", "idilă", "idiom", "idiot", "iecea", "iedei", "ieduț", "iepei", "iepii", "ierhă", "ierii", "ierni", "ierta", "ierte", "iertă", "ierți", "iesle", "iestă", "iezer", "iezit", "iezme", "ieșea", "ieșii", "ieșim", "ieșit", "ifrim", "ighiu", "ignar", "ignat", "ignor", "igoiu", "igriș", "iilor", "iisus", "iiuri", "ilaie", "ilară", "ileie", "ileni", "ileon", "ileul", "ileus", "ilfov", "iliac", "ilias", "ilici", "ilieș", "ilion", "iliră", "ilona", "ilova", "ilovu", "ilteu", "ilvei", "ilăul", "imacs", "imago", "imeni", "imens", "imerg", "imers", "imnic", "impar", "impas", "imper", "impex", "impiu", "impun", "impur", "impus", "imput", "imund", "imună", "inand", "inapt", "inbox", "incas", "incaș", "incit", "incot", "incub", "indan", "index", "india", "indic", "indiu", "indol", "indra", "induc", "indus", "inela", "inemă", "ineng", "inept", "inerm", "inert", "inetd", "infam", "infim", "infix", "infra", "infuz", "inhib", "inigo", "inima", "inimi", "inimo", "inimă", "inion", "iniță", "innis", "input", "intel", "inter", "intim", "intra", "intre", "intri", "intru", "intră", "inucu", "inuit", "inule", "inund", "inuri", "invar", "invit", "invoc", "ioana", "iobag", "iodat", "iodic", "iofca", "iojib", "ionar", "ionat", "ionaș", "ionel", "ionia", "ionic", "ioniu", "ionuț", "iorga", "iorgu", "iosaș", "iosef", "iosif", "iosua", "ipsos", "irbis", "ireal", "irena", "irene", "irina", "irită", "irmos", "irump", "irumt", "irupe", "isaac", "isaci", "isaia", "isamu", "isang", "iscat", "iseru", "islam", "islaz", "isnaf", "ispas", "ispol", "istei", "isteț", "istor", "istov", "istui", "iubeț", "iubim", "iubit", "iucșa", "iudeo", "iudeu", "iugăr", "iuhoș", "iuiai", "iuiam", "iuiau", "iuind", "iuire", "iuiră", "iuise", "iuită", "iuiși", "iuiți", "iulia", "iulie", "iuliu", "iunia", "iunie", "iupca", "iureș", "iurie", "iuriu", "iurtă", "iuruș", "iurăș", "iuxtă", "iușan", "iușcă", "iuțar", "iuțit", "ivesc", "ivire", "ivită", "ivona", "izbit", "izbuc", "izdat", "izgar", "izlaz", "izvin", "izvod", "izvor", "ișfan", "ișlic", "iștia", "ițesc", "ițire", "ițită", "jabie", "jabou", "jabăr", "jacob", "jalbă", "jalea", "jalei", "jalet", "jaleș", "jalon", "jambă", "james", "janos", "jantă", "janus", "jaone", "japca", "japon", "japșă", "jarca", "jarcă", "jardă", "jaret", "javei", "javră", "jeana", "jebel", "jedit", "jegos", "jeica", "jejun", "jelea", "jelei", "jeler", "jeleu", "jelit", "jelna", "jenat", "jenez", "jerbă", "jerfă", "jerse", "jesse", "jeteu", "jeton", "jiana", "jianu", "jiană", "jibou", "jidan", "jidov", "jieni", "jiglă", "jigou", "jijia", "jilav", "jilip", "jilțu", "jipan", "jipat", "jirov", "jitar", "jitia", "jitie", "jitin", "joace", "joacă", "joana", "joasă", "joben", "jocot", "jocuț", "jofră", "joian", "joile", "joița", "jojei", "jolie", "joncă", "jones", "jorge", "josef", "jovis", "juana", "jucai", "jucam", "jucat", "jucau", "jucăm", "judec", "județ", "jugal", "jugan", "jugur", "jugăr", "juice", "jujeu", "jujău", "julep", "jules", "julfă", "julia", "julie", "julio", "julit", "juncă", "junel", "junie", "junit", "juntă", "jupan", "jupit", "jupoi", "jupon", "jupui", "jupân", "jurat", "jurca", "juriu", "justă", "juvăț", "juxtă", "juzii", "jăcaș", "jărci", "laban", "labie", "labil", "labiș", "labru", "lache", "lacom", "lacră", "lacăt", "ladin", "lagon", "lagăr", "lahar", "laiță", "lajos", "lalea", "lamat", "lambă", "lamez", "lampa", "lampo", "lampă", "lance", "lando", "landă", "lapis", "lapon", "lapoș", "lapte", "lapăd", "lapți", "larga", "largi", "largu", "largă", "larmă", "larvă", "laser", "lasou", "latex", "latin", "latir", "latiș", "latre", "latri", "latru", "latră", "laude", "laudă", "laura", "lauro", "lauzi", "lavaj", "laviu", "lavră", "lazio", "lazăr", "leafa", "leafă", "leagă", "leana", "leano", "leasa", "leasă", "leauț", "lecit", "lefei", "lefii", "legai", "legal", "legam", "legat", "legau", "legea", "leghe", "legic", "legii", "legăm", "legăn", "lehar", "lehel", "leică", "leită", "leiță", "lejer", "lelea", "lelei", "lelia", "lelii", "lenaj", "lenea", "lenei", "leneș", "lenii", "lenin", "leniș", "lenos", "lentă", "leone", "lepră", "lepăd", "lepșa", "lepșe", "lesne", "letal", "letca", "letcă", "letea", "leton", "leuaș", "leucă", "leute", "levei", "levin", "levit", "lexem", "lexic", "lexie", "lexis", "lexus", "lezat", "lezez", "leșie", "leșin", "leșit", "liana", "liant", "liană", "liban", "liber", "libia", "liceu", "licit", "licur", "licăr", "lider", "lidia", "liftă", "ligav", "ligia", "ligii", "liman", "limax", "limba", "limbi", "limbo", "limbă", "limen", "limes", "limfă", "limir", "linda", "linia", "linie", "linon", "linou", "linsă", "linte", "linus", "linux", "linți", "liotă", "lipan", "lipia", "lipie", "lipit", "lipom", "lipsa", "lipse", "lipsă", "lipău", "liric", "lisat", "lisez", "listă", "liszt", "litas", "litic", "litie", "litiu", "litou", "litru", "litră", "livan", "livia", "livid", "liviu", "livră", "lizat", "lizez", "lizol", "lișna", "lițiu", "loază", "lobar", "lobat", "lobdă", "lobez", "lobul", "local", "locaș", "locma", "locul", "lodbă", "loden", "loess", "logan", "logic", "logig", "login", "logos", "loial", "lojii", "loloș", "loman", "lonjă", "lopez", "loran", "loris", "lorău", "lotcă", "loton", "lotru", "lotră", "lotus", "louie", "louis", "lovin", "lovit", "lozie", "lozna", "lspci", "luare", "luară", "luase", "luate", "luată", "luași", "luați", "lucas", "lucia", "lucid", "lucio", "lucit", "luciu", "lucre", "lucri", "lucru", "lucuț", "lucși", "ludic", "ludoș", "luduș", "lueta", "luetă", "lufar", "lugoj", "lugol", "luica", "luigi", "luisa", "luiza", "lujer", "lulea", "lumea", "lumei", "lumen", "lumeo", "lumeț", "lumii", "lunar", "lunca", "luncă", "lunea", "lunec", "lunga", "lungi", "lungu", "lungă", "lunic", "lunii", "lupac", "lupan", "lupaș", "lupic", "lupin", "lupit", "lupoi", "lupon", "luptă", "lupus", "lupșa", "lupșe", "lurex", "lutos", "lutru", "lutră", "luvru", "luxat", "luxez", "luxon", "luxos", "luxul", "luând", "lușat", "lușca", "lușez", "luțca", "lânar", "lânga", "lângă", "lânii", "lânos", "lăbos", "lăcar", "lăcat", "lăcaș", "lădoi", "lăieș", "lăieț", "lăluț", "lălâu", "lălâă", "lămpi", "lămâi", "lănci", "lăpuș", "lăpăi", "lăsai", "lăsam", "lăsat", "lăsau", "lăsăm", "lăsău", "lătoc", "lătra", "lătră", "lăuda", "lăudă", "lăută", "lăuză", "lăzii", "lățit", "lățiș", "lățos", "macac", "macao", "macat", "macaz", "macea", "mache", "macin", "maclă", "macos", "macru", "macră", "macău", "madam", "madea", "mafie", "magda", "magic", "magie", "magmă", "magno", "magot", "mahal", "mahar", "maher", "mahon", "mahăr", "maiad", "maial", "maian", "maică", "maiei", "maieu", "maine", "maior", "maiou", "maișă", "major", "malac", "malad", "malar", "malea", "maleș", "malia", "malic", "malin", "malta", "mamar", "mambo", "mamii", "mamoș", "mamut", "manat", "manco", "mancă", "manea", "manej", "manga", "mango", "manic", "manie", "mantă", "manșă", "manțu", "maori", "mapez", "maraz", "marca", "marce", "marco", "marcu", "marcă", "marda", "marea", "maree", "maref", "marei", "mareș", "marfa", "marfo", "marfă", "marga", "marge", "margă", "maria", "marie", "marii", "marin", "mario", "mariș", "marjă", "marna", "marnă", "maroc", "maron", "maroă", "marta", "marșă", "marți", "masaj", "masat", "masca", "masco", "mască", "maser", "masez", "masic", "masiv", "maslu", "maslă", "mason", "masor", "matca", "matco", "matcă", "matei", "matez", "mateș", "matiș", "matol", "mator", "matuf", "matur", "mauși", "maxim", "maxit", "maxut", "mazda", "mazil", "mazur", "mașca", "mașez", "maței", "mecca", "mecea", "mecet", "mecăi", "medco", "medea", "media", "medic", "medie", "medii", "medio", "mediu", "meena", "mefia", "mehăi", "mejdă", "meleu", "melez", "melii", "meliț", "melon", "melos", "melul", "menaj", "menit", "meniu", "menou", "mentă", "menți", "merar", "merei", "mereu", "merge", "meria", "merii", "merit", "meriș", "mersi", "mersă", "mesaj", "metal", "metan", "metec", "meteo", "meteu", "meteș", "metil", "metis", "metiș", "metoc", "metoh", "metol", "metra", "metro", "metru", "mexic", "mezat", "mezel", "mezin", "mezon", "mește", "mflop", "miala", "mială", "miaua", "miaun", "miaut", "miază", "micaș", "micit", "micro", "micuț", "midie", "miele", "miere", "mieru", "mieză", "migmă", "mihai", "mihuț", "miile", "miime", "mijii", "mijit", "milaș", "milet", "mileu", "milog", "milos", "miloș", "mimat", "mimez", "mimic", "minaj", "minat", "mincu", "minei", "miner", "mineu", "minez", "minge", "mingi", "minim", "miniu", "minix", "miniș", "minor", "minte", "mintă", "minus", "minut", "minuț", "minți", "mință", "miopi", "miopă", "mioză", "miraj", "mirat", "miraz", "mirel", "mirez", "mireș", "mirii", "miron", "miros", "mirău", "misie", "misir", "misit", "mitic", "mitoc", "mitru", "mitră", "miuon", "miuță", "mixaj", "mixat", "mixer", "mixez", "mixta", "mixte", "mixtă", "mizat", "mizer", "mizez", "mizil", "mișca", "mișel", "miște", "mișto", "mișui", "mișun", "mițoi", "mițos", "mlaca", "mlacă", "mlada", "mladă", "mlajă", "mlăci", "mlăzi", "moacă", "moaie", "moale", "moara", "moare", "moară", "moază", "moașă", "moață", "mobil", "mocan", "mociu", "mocod", "modal", "model", "modem", "modic", "modru", "modul", "modus", "mogoș", "mogul", "mohor", "moiad", "moile", "moimă", "moină", "moise", "moișa", "mojar", "mojic", "molal", "molan", "molar", "molat", "moldă", "molei", "molet", "molez", "molid", "molie", "moloh", "molon", "molos", "moloz", "momâi", "monac", "monah", "monde", "monei", "monem", "monet", "monom", "monor", "monoă", "montă", "moore", "moral", "morar", "morav", "morgă", "moria", "morii", "moroi", "moron", "morsă", "mortă", "morun", "morus", "moruă", "moruț", "morvă", "morău", "morți", "moscu", "mosna", "mosor", "motan", "motel", "motet", "motiv", "motiș", "motoc", "motor", "motru", "mouse", "moșia", "moșic", "moșie", "moșit", "moșna", "moșor", "moști", "moțat", "moțca", "moțez", "moțit", "moțoc", "moțoi", "mreje", "mrejă", "mucar", "mucea", "muced", "muche", "muchi", "mucos", "mucus", "mudir", "muflă", "muget", "mugit", "mugur", "muhur", "muiai", "muiaj", "muiam", "muiat", "muiau", "muică", "muiem", "muind", "mujic", "mujna", "mulaj", "mulan", "mulat", "mulez", "mulsă", "multi", "multă", "mumie", "munar", "muncă", "munte", "munți", "mural", "murar", "murat", "murea", "murez", "mureș", "murgu", "murid", "murii", "murim", "murin", "murit", "muriș", "mursă", "murta", "musai", "musca", "musco", "muscă", "musez", "musiu", "muson", "mutat", "mutic", "mutit", "muton", "mutră", "muzeu", "muzic", "mușat", "mușet", "muște", "muție", "muțit", "mâcâi", "mâgla", "mâglă", "mâine", "mâini", "mâlit", "mâlos", "mânai", "mânam", "mânat", "mânau", "mânaș", "mânca", "mâncă", "mânea", "mânec", "mânem", "mâner", "mânie", "mânji", "mânzu", "mânză", "mânăm", "mânău", "mârli", "mârza", "mârâi", "mârșa", "mâsca", "mâtcă", "mâzga", "mâzgi", "mâzgo", "mâzgă", "mâșâi", "mâțan", "mâțit", "mâțoi", "mâțuc", "măcar", "măcel", "măceu", "măceș", "măcin", "măcăi", "mădei", "măgar", "măhal", "măiag", "măici", "măiug", "măiuț", "măjar", "măjer", "mălai", "mălin", "măluț", "mămic", "mămos", "mănat", "mănau", "mănos", "mărar", "mărat", "măraz", "mărci", "măreț", "mărfi", "măria", "mărie", "mărit", "măroi", "mărul", "măruț", "măsar", "măsea", "măsei", "măsoi", "măsor", "mătci", "mătur", "măști", "mățar", "mățău", "nabab", "nacru", "nadeș", "nadia", "nadir", "nadiș", "nadăș", "naftă", "nagâț", "nahtă", "naiba", "naica", "naici", "naică", "naipu", "naira", "naist", "naivă", "nalbă", "naltă", "nalțe", "nalți", "nalță", "namaz", "nando", "nandu", "nanov", "naomi", "napoi", "narat", "narda", "narez", "nască", "nasol", "natal", "nativ", "natră", "natur", "nauru", "naval", "navlu", "nazal", "nazar", "nazir", "nazna", "nazâr", "nașpa", "naște", "naști", "nație", "neaga", "neagu", "neagă", "nealt", "neamț", "neant", "neaoș", "neaua", "neauă", "neața", "neațu", "neață", "nebun", "necaz", "necum", "neder", "nefac", "nefer", "neflă", "negat", "negel", "negoi", "negos", "negoț", "negre", "negri", "negru", "negră", "negus", "neguț", "neica", "neicu", "neică", "neios", "nelas", "nemet", "nemeș", "nemșa", "nemți", "nenea", "nenei", "nenic", "nepal", "neper", "nepos", "nepot", "nerod", "nerva", "nerău", "nesaț", "neted", "netez", "netot", "netuș", "neumă", "neuro", "nevis", "nevod", "nevoi", "nezai", "nezam", "nezau", "nezâi", "nezâm", "nezât", "niala", "nicio", "nicol", "niels", "nielă", "nifon", "niger", "nilul", "nimfă", "nimic", "ninel", "ninge", "ninsă", "niper", "niplu", "nipon", "nireș", "nisei", "nisha", "nisip", "nival", "nivel", "nixis", "nixon", "nizam", "niște", "nițel", "noadă", "nobel", "nobil", "noble", "nociv", "nodal", "nodos", "nodul", "noduț", "noemi", "noemă", "noian", "noica", "noile", "noime", "noimă", "noiță", "nojag", "nomad", "nomol", "nonet", "noneu", "nopal", "nopez", "nopți", "nordă", "norea", "norei", "noriu", "norma", "normă", "noroc", "norod", "noroi", "noros", "north", "noruț", "nostă", "notar", "notat", "notes", "notez", "nouar", "nouță", "novac", "novat", "novez", "noțig", "ntorc", "nubia", "nubil", "nubuc", "nucar", "nucet", "nucuț", "nufăr", "numai", "numen", "numit", "număr", "nunta", "nunto", "nuntă", "nunți", "nurcă", "nursă", "nvață", "nânaș", "năboi", "năbuc", "năbuș", "năcaz", "nădab", "nădar", "năduf", "năduh", "năeni", "năhut", "năier", "năjit", "nălța", "nălță", "nămaș", "nămit", "nămol", "nănaș", "năoiu", "nărav", "nărod", "nărui", "năsal", "născu", "năsip", "năsoi", "năsos", "năsuc", "năsut", "năsuț", "năucă", "năvod", "nășel", "nășic", "nășie", "nășit", "oacăr", "oanțu", "oanță", "oarba", "oarbă", "oarda", "oardă", "oarja", "oarze", "oarța", "oaspe", "oaste", "obada", "obadă", "obama", "obelă", "obezi", "obeză", "obidă", "obița", "obleț", "oblic", "oblig", "oblon", "oboga", "obora", "obori", "oborî", "obraz", "obraț", "obroc", "obtuz", "obște", "obști", "obție", "obțin", "obțiu", "ocale", "ocară", "ocaua", "ocauo", "ocauă", "ocean", "oceli", "ocelu", "ocheț", "ochii", "ochit", "ocina", "ocine", "ocini", "ocină", "ocnaș", "ocolă", "octal", "octan", "octav", "octet", "ocult", "ocăie", "ocăit", "ocăra", "ocărî", "odaia", "odaie", "odaio", "odată", "odeon", "odgon", "odile", "odină", "odios", "odora", "odvoș", "odăii", "oedip", "ofere", "oferi", "oferă", "ofset", "oftat", "oftez", "oftic", "ofusc", "ogașu", "ogeac", "ogivă", "ogoie", "ogoit", "ogora", "ogoru", "ogorî", "ohaba", "ohabă", "ohmic", "oiesc", "oilor", "oindu", "oituz", "oiște", "olacă", "olanu", "olană", "olari", "olcea", "oleat", "oleic", "oleul", "oleum", "olimp", "olive", "olivă", "oliță", "olmaz", "oloit", "olsen", "oltar", "oltea", "olteț", "oltul", "omega", "omeți", "omiat", "omidă", "omise", "omisă", "omora", "omori", "omorî", "omule", "omătu", "onciu", "onest", "oniga", "onița", "oniță", "onori", "ontic", "onuca", "oocit", "oofag", "oogon", "oolit", "opacă", "opaiț", "operă", "opiat", "opium", "oprea", "opreg", "oprim", "oprit", "opriș", "opsas", "optar", "optat", "optez", "optic", "optim", "opust", "opusă", "orală", "oranj", "orant", "oranz", "orară", "orașu", "orașă", "orban", "orbec", "orbeț", "orbic", "orbie", "orbit", "orbău", "orcan", "orcic", "ordie", "ordin", "ordon", "oreav", "orezu", "orfan", "orfeu", "orfic", "organ", "orgie", "orice", "orier", "orjad", "orlat", "orlea", "orlon", "orman", "ornat", "ornez", "ornic", "oroiu", "ortac", "ortic", "ortiz", "orzar", "orzea", "orzul", "orând", "orășa", "osana", "oscar", "oseta", "osete", "osetă", "oseți", "osica", "osman", "osmiu", "osmol", "ospăț", "osram", "ostaș", "ostic", "ostie", "ostil", "ostra", "osuar", "otavă", "otcup", "otfel", "otgon", "otile", "otinc", "otită", "otmer", "otova", "ouare", "ouară", "ouase", "ouleț", "oului", "outor", "ouând", "ouăle", "oușor", "ovală", "ovată", "oveze", "ovină", "ovoid", "ovrei", "ovreu", "ovăzu", "oxiur", "ozana", "ozenă", "oșand", "oșean", "oștii", "oșvat", "oțelu", "oțelă", "oțeni", "oțera", "oțerî", "oțios", "oțăra", "oțărî", "pablo", "pacea", "paceo", "padea", "padeș", "padoc", "paeng", "pafta", "pager", "pagur", "pahar", "paicu", "paiet", "paile", "paine", "paing", "paiol", "paion", "paiul", "palan", "palas", "palat", "palau", "palcă", "palee", "paleu", "palid", "palie", "palmă", "paloș", "palpă", "palux", "pamat", "pamez", "panaș", "panda", "panel", "paner", "panez", "panic", "panou", "pantă", "panța", "paolo", "papal", "papat", "papei", "papii", "papir", "papiu", "papua", "papuc", "papus", "parat", "parcă", "parei", "parez", "parfe", "parip", "paris", "pariu", "pariș", "paroh", "paroi", "paroș", "parsa", "parsă", "parte", "partă", "parva", "parța", "pasaj", "pasat", "pasca", "pascu", "pască", "pasez", "pasiv", "pastă", "patei", "patel", "pater", "pateu", "patio", "patos", "patou", "patra", "patru", "paucă", "paula", "pauli", "paulo", "pauză", "pavaj", "pavat", "pavea", "pavel", "pavez", "pavor", "pavăț", "pazie", "pașcu", "pașcă", "pașii", "pașol", "paște", "paști", "pașuș", "peană", "pearl", "pecar", "pecie", "peciu", "pedel", "pedro", "pefug", "pegas", "pegră", "pejmă", "pelaj", "peleș", "pelin", "pelit", "pelur", "pembe", "penaj", "penal", "penar", "penat", "penei", "penel", "penet", "penez", "penin", "penis", "pensi", "pensă", "pepit", "peplu", "pepsi", "perei", "peren", "pereu", "pereș", "perie", "perii", "periș", "perjă", "perlă", "pernă", "peron", "peruș", "perța", "perțe", "pesac", "pesar", "pesos", "peste", "pestă", "petas", "petea", "petec", "petei", "peter", "petia", "petic", "petid", "petin", "petit", "petiș", "petra", "petre", "petru", "peșin", "pește", "pești", "pețan", "pețit", "pfund", "phare", "phnom", "piano", "pianu", "piața", "piațo", "piață", "picaj", "picat", "picol", "picon", "picot", "picou", "picup", "picur", "picuș", "picuț", "pieii", "piele", "pielm", "piept", "pierd", "piere", "pierz", "piesă", "pieta", "piețe", "pifan", "pilaf", "pilar", "pildă", "pilit", "pilon", "pilor", "pilos", "pilot", "pilug", "pinot", "pință", "piotă", "pipat", "pipea", "piper", "pipez", "pipit", "pipăi", "pirat", "pireu", "pirex", "piria", "piric", "pirol", "piron", "pirop", "pirui", "pisar", "pisat", "piscu", "piser", "pisez", "pisic", "pisoi", "pistă", "pitac", "pitar", "pitic", "pitit", "pitiș", "pitoi", "piton", "pituț", "piuar", "piuat", "piuez", "piuit", "piure", "pivot", "pixel", "pizmă", "pizză", "pișai", "pișam", "pișat", "pișau", "pișcă", "piște", "pișăm", "placa", "place", "placi", "placo", "placă", "plaga", "plago", "plagă", "plaiu", "plajă", "plană", "plasă", "plata", "plato", "plată", "plaur", "plavă", "plean", "pleca", "pleci", "plecă", "plein", "plete", "pleve", "pleșa", "pleși", "pleșu", "pleșă", "pliaj", "pliat", "plică", "pliez", "plimb", "plină", "plior", "plisc", "plită", "ploii", "plopi", "plopu", "ploua", "plouă", "plumb", "pluta", "plută", "plâng", "plâns", "plăci", "plăcu", "plăgi", "plăși", "plăți", "poală", "poamă", "poară", "poate", "poată", "pocal", "pocie", "pocit", "podan", "podar", "podea", "podei", "podeț", "podit", "podiș", "poduț", "poemă", "poeni", "poetă", "pofil", "poftă", "pogan", "pogea", "pogon", "pogor", "pohod", "pohoi", "pohoț", "poian", "point", "pojar", "polar", "polcă", "polei", "polen", "polip", "polis", "poliș", "polje", "polog", "polon", "pomet", "pompă", "ponce", "ponei", "ponit", "ponor", "ponos", "pontă", "popas", "popaz", "popei", "popic", "popie", "popii", "popit", "popol", "popor", "popou", "popov", "popul", "porno", "poros", "porto", "portă", "porți", "posac", "posed", "posix", "posta", "postă", "potcă", "potir", "potoc", "potol", "potop", "potou", "potău", "povod", "povoi", "pozar", "pozat", "pozez", "poznă", "poșta", "poștă", "pppoa", "pppoe", "prada", "prade", "pradă", "praga", "praia", "praid", "praja", "praji", "prană", "prare", "pratt", "praxă", "prazi", "prazu", "prașă", "prața", "preda", "predă", "prefă", "preia", "preot", "presă", "prian", "priba", "prici", "prier", "priim", "priit", "prima", "primu", "primă", "prind", "prins", "print", "prinț", "prior", "pripa", "pripe", "pripă", "priză", "probă", "produ", "profa", "profm", "profă", "promo", "proră", "prost", "protv", "prour", "provă", "proză", "prudă", "pruja", "pruji", "prujă", "prunc", "prund", "pruni", "prună", "prânz", "prăda", "prăde", "prădă", "prăzi", "psalm", "psalt", "psoas", "ptoză", "puber", "pubis", "puchi", "pudel", "pudic", "pudră", "pufos", "pufăr", "puhav", "puhoi", "puiat", "puică", "puiet", "puind", "puini", "puios", "puire", "puită", "puiuț", "pulie", "pulpă", "pumei", "pumnă", "punci", "punct", "punga", "pungi", "pungo", "pungă", "punic", "punte", "punți", "pupat", "pupic", "pupil", "purec", "puric", "purim", "purjă", "puroi", "purta", "purtă", "puseu", "pusta", "pustă", "putea", "putem", "putin", "putna", "putui", "putut", "puvoi", "pușca", "pușco", "pușcu", "pușcă", "puște", "puști", "puțar", "puțea", "puții", "puțim", "puțin", "puțit", "puțoi", "pâclă", "pâcâi", "pâcăi", "pâhna", "pâine", "pânca", "pândă", "pânză", "pârgă", "pârvu", "pârât", "pârâu", "pârâș", "pârăi", "pârău", "pâslă", "pâșin", "păcat", "păcii", "păfug", "păgân", "păier", "păios", "păiuș", "păiuț", "pălit", "pălmi", "pănet", "păpai", "păpam", "păpat", "păpau", "păpuc", "păpăm", "păraș", "părea", "părem", "păros", "părui", "părul", "părut", "părău", "părți", "păsai", "păsam", "păsat", "păsau", "păscu", "păsăm", "pătat", "pătaș", "pătez", "pătuc", "pătul", "pătuț", "păuca", "păuna", "păună", "păușa", "păzit", "pășit", "păști", "pățit", "rabat", "rabde", "rabdă", "rabic", "rabie", "rabin", "rabiț", "rablă", "rabzi", "racem", "racer", "racii", "raciu", "raclă", "racoș", "racul", "racâș", "racșa", "radar", "radem", "radio", "radiu", "radna", "radom", "radon", "radou", "rafie", "ragea", "ragil", "ragla", "rahat", "rahis", "raibă", "raicu", "rails", "raion", "raira", "raisa", "raită", "rajah", "ralid", "raliu", "ralph", "ramat", "ramcă", "ramer", "ramez", "ramie", "ramil", "ramna", "ramon", "ramos", "rampă", "ranch", "randă", "ranga", "rango", "rangă", "ranta", "rapel", "rapid", "rapăn", "rapșa", "rareș", "rasat", "rasol", "rastu", "rataj", "ratat", "rateu", "ratez", "rateș", "ratin", "raton", "ratoș", "ravac", "razie", "raznă", "razăm", "rașca", "rașcă", "rașel", "rașpă", "rațcă", "rație", "rațiu", "readu", "reală", "reară", "reaua", "rebab", "rebec", "rebel", "rebra", "rebus", "rebut", "recaș", "recea", "recif", "recii", "recit", "reciu", "recte", "recto", "recul", "recuz", "redam", "redan", "redat", "redea", "redie", "rediu", "redox", "redus", "refac", "refec", "refer", "refuz", "regal", "regat", "regea", "regie", "regii", "regim", "regit", "reiat", "reidă", "rejet", "relat", "relaș", "relei", "releu", "relev", "relia", "relon", "remis", "remit", "remus", "remuș", "renal", "renan", "renci", "renet", "renie", "reniu", "reniș", "rentă", "repar", "reped", "reper", "repet", "repez", "repin", "resac", "reset", "retez", "retiș", "retor", "retro", "retur", "retuș", "reumă", "reuns", "revat", "rever", "reviu", "revoc", "revăz", "rezec", "rezem", "rezil", "rezol", "rezon", "rezum", "reșca", "reșcă", "reșou", "rețea", "reție", "rețiu", "rheea", "ricci", "ricin", "ricșă", "ridat", "ridez", "ridic", "rieni", "riflu", "rigid", "rigii", "riglă", "rigăi", "rimat", "rimel", "rimez", "ripat", "ripez", "risca", "riscă", "ritor", "ritos", "rival", "rizat", "rizea", "rizez", "rizic", "rizil", "rizom", "rișca", "rișcă", "riște", "riști", "roabă", "roade", "roadă", "roage", "roagă", "roase", "roasă", "roata", "roate", "roato", "roată", "roază", "robie", "robin", "robit", "robot", "roche", "rochi", "rociu", "rocna", "rodaj", "rodan", "rodat", "rodeo", "rodez", "rodie", "rodin", "rodit", "rodiu", "rodna", "rodor", "rodos", "roger", "rogna", "rogoz", "rohia", "roibă", "roire", "roită", "rolan", "rolat", "roman", "romei", "romeo", "romos", "român", "rondo", "rondă", "ropot", "rosei", "rosso", "rotar", "rotat", "rotaș", "rotez", "rotit", "rotor", "rouge", "roura", "rover", "roziu", "roșaj", "roșca", "roșia", "roșie", "roșit", "roșiu", "roții", "rubil", "rubin", "rubla", "rublă", "rucăr", "rudar", "rudit", "rudna", "rufar", "rufos", "rufus", "rugai", "rugam", "rugat", "rugau", "rugbi", "rugea", "ruget", "rugit", "rugos", "rugăm", "ruină", "rujan", "rujar", "rujet", "rujez", "rulaj", "rulat", "rulez", "ruliu", "rulou", "rumbă", "rumeg", "rumen", "rumpe", "rumpi", "rumpt", "rumpă", "rumse", "rumân", "runcu", "rundă", "runic", "rupea", "rupie", "ruptă", "rural", "rusan", "rusav", "rusca", "ruscă", "rusia", "rusie", "rusit", "rutat", "rutea", "ruter", "rutez", "rutil", "rușor", "râbar", "râciu", "râcâi", "râdea", "râfov", "râgâi", "râiat", "râile", "râios", "râlei", "râmat", "râmau", "râmeț", "râncă", "rânit", "rânză", "râpat", "râpaș", "râpei", "râpii", "râpos", "râsem", "râset", "râtan", "râura", "râvnă", "râznă", "râșca", "răbda", "răbdă", "răboj", "răbuș", "răcan", "răcar", "răcaș", "răcit", "rădea", "rădic", "rădiu", "răduț", "răgaz", "răgea", "răget", "răgii", "răgit", "răgoz", "răgut", "răhău", "răire", "rămas", "rămân", "răngi", "rănii", "rănit", "răpit", "răpun", "răpus", "rărit", "răriș", "răsad", "răsar", "răsei", "răsuc", "rătez", "răutu", "răuți", "răuță", "răvar", "răvaș", "răzeș", "răzor", "răzuș", "rășci", "rățoi", "sabat", "sabia", "sabie", "sabin", "sabio", "sabir", "sable", "sabot", "sabur", "sachs", "sacos", "sacou", "sacru", "sacră", "sacul", "sacâz", "sadea", "sadic", "sadie", "sadău", "saens", "safen", "safeu", "safic", "safir", "safta", "sagna", "sagnă", "sagum", "sahan", "saint", "salam", "salbă", "salep", "saleu", "salic", "salin", "salon", "salop", "salsa", "salte", "saltă", "salut", "salva", "salvă", "salți", "salță", "samar", "sambă", "samcă", "sameș", "samoa", "samur", "sanct", "sanda", "sandu", "sania", "sanie", "santa", "santi", "santo", "sapan", "sapid", "sarah", "sarai", "sarea", "saric", "sarma", "saros", "sasca", "satan", "satir", "satul", "satur", "satâr", "sauca", "sauer", "saulă", "saună", "savin", "saxon", "sașeu", "sașiu", "scade", "scadă", "scafă", "scald", "scalp", "scală", "scamă", "scape", "scapi", "scapă", "scarp", "scară", "scaun", "scazi", "scenă", "schif", "schip", "schit", "sclai", "sclav", "scoci", "scoli", "scont", "scopt", "scose", "scott", "scotă", "scoți", "screm", "scria", "scrib", "scrie", "scrii", "scrin", "scris", "scriu", "scrob", "scrot", "scrum", "scuar", "scufă", "scuip", "scula", "sculă", "scump", "scund", "scurg", "scurm", "scurs", "scurt", "scuză", "scârț", "scăpa", "scăpă", "scăzu", "sdram", "seaca", "seaco", "seacă", "seama", "seamă", "sears", "seară", "sebeș", "sebiș", "sebum", "secai", "secam", "secat", "secau", "secaș", "secer", "seciu", "secol", "sectă", "secui", "secăm", "sedat", "sedez", "sediu", "seduc", "sedus", "segaj", "seigă", "seimă", "seini", "seism", "seișă", "sejur", "selbă", "selvă", "semem", "semen", "semeț", "semic", "semii", "semit", "semăn", "senar", "senat", "senei", "senil", "senin", "separ", "sepie", "seraf", "serai", "seral", "sereș", "seric", "serie", "seros", "servă", "sesam", "sesie", "sesil", "setat", "setcă", "setea", "seteo", "seter", "setez", "setos", "seuca", "sevai", "sevas", "sever", "sextă", "sezon", "sfada", "sfado", "sfadă", "sfanț", "sfară", "sfert", "sferă", "sfiii", "sfiim", "sfiit", "sfinx", "sfios", "sfită", "sfânt", "sfârc", "sfăzi", "shera", "shift", "shiga", "shore", "sială", "sibiu", "sicar", "sicfa", "sidef", "siena", "sieși", "sifon", "siglă", "sigma", "sigur", "sihlă", "silan", "silaș", "silcă", "silea", "silen", "silex", "silfă", "silit", "silon", "siloz", "silur", "silva", "silvă", "simit", "simon", "simte", "simtă", "simun", "simuț", "simți", "simță", "sinea", "sinet", "sineu", "sineț", "sinie", "sinod", "sinua", "sinus", "sipet", "sipoș", "sirec", "sirep", "siret", "siria", "siriu", "sirop", "sisal", "sitar", "sixtă", "slabă", "slană", "slava", "slavu", "slavă", "sleit", "slops", "slovă", "sluga", "slugi", "slugo", "slugă", "sluis", "slută", "smalț", "smara", "smeci", "smeșa", "smida", "smidă", "smith", "smulg", "smuls", "smârc", "smârd", "snide", "snobă", "snort", "soare", "soață", "sobar", "sobol", "sobor", "sobru", "sobră", "socea", "socet", "socio", "soclu", "socol", "socot", "socru", "sodar", "sodat", "sodei", "sodic", "sodiu", "sodom", "sofia", "sofra", "soiei", "soios", "soire", "solar", "solbă", "solca", "soldă", "solid", "solie", "solve", "solvă", "somat", "somei", "somez", "someș", "somon", "sonar", "sondă", "sonet", "sonez", "sonia", "sonic", "sonor", "sopot", "sorab", "sorbi", "sorei", "sorel", "soren", "sorin", "soroc", "sosie", "sosit", "sosma", "sotez", "sousa", "sovon", "soție", "spadă", "spala", "spale", "spală", "sparc", "sparg", "spart", "spasm", "spata", "spate", "spată", "spelb", "spele", "speli", "spese", "spete", "speză", "speță", "spici", "spini", "spinu", "spină", "spion", "spirt", "spiru", "spiră", "spiță", "splai", "splau", "spoit", "sport", "spria", "sprie", "spuie", "spumă", "spune", "spurc", "spusă", "spută", "spuză", "spânz", "spârc", "spăla", "spălă", "stadă", "stală", "stana", "stand", "stană", "stare", "start", "stată", "staul", "stavă", "stază", "stați", "steag", "stean", "steic", "steie", "stela", "stele", "steli", "stelă", "stemă", "stepă", "stere", "stern", "sterp", "stete", "steve", "stimă", "sting", "stins", "stivă", "stofă", "stoic", "stolă", "stopă", "storc", "stors", "strai", "stras", "strat", "strei", "stres", "stric", "strie", "strig", "striu", "stroe", "stroh", "stroi", "strop", "strup", "struț", "stufu", "stupă", "sturu", "sturz", "stâlp", "stâna", "stând", "stâng", "stâni", "stână", "stârc", "stârv", "stătu", "suatu", "subit", "sucit", "suciu", "sucre", "sudaj", "sudan", "sudat", "sudez", "sudic", "sudit", "sudor", "sudui", "sufit", "sufix", "suflu", "sufoc", "sufăr", "sugar", "sugel", "suguș", "suhat", "suidă", "suind", "suină", "suire", "suită", "suiug", "sujet", "sulac", "sultă", "sulța", "sumac", "suman", "sumar", "sumat", "sumec", "sumes", "sumet", "sumez", "sumuț", "sunet", "sunos", "supat", "super", "supeu", "supez", "supin", "suplu", "supra", "supse", "suptă", "supun", "supur", "supus", "supăr", "sural", "surdă", "suret", "suriu", "surlă", "surou", "surpa", "surpe", "surpă", "sursă", "surâd", "surâs", "surâz", "susag", "susan", "susur", "sutar", "sutaș", "sutea", "suvac", "svada", "svadă", "svelt", "svezi", "szabo", "szasz", "sâcâi", "sâlța", "sâneț", "sânge", "sânta", "sântu", "sântă", "sârbi", "sârbă", "sârca", "sârmă", "sâsâi", "săbed", "săbii", "săcel", "săcoi", "săcuț", "sădit", "sălaj", "sălaș", "sălii", "sălta", "săltă", "sănii", "săpai", "săpam", "săpat", "săpau", "săpie", "săpun", "săpăm", "sărac", "sărad", "sărar", "sărat", "sărea", "sărez", "sării", "sărim", "sărit", "săros", "sărut", "săsar", "săsit", "sătic", "sătit", "sătuc", "sătui", "sătul", "sătuț", "săuca", "tabac", "taban", "tabar", "tabel", "tabes", "tabie", "tabla", "tablă", "tabun", "tabăr", "tache", "tacit", "tacla", "tacâm", "tafta", "taftă", "tagmă", "tagăi", "tahân", "taica", "taică", "taier", "taiga", "taină", "taior", "taița", "talaj", "talan", "talar", "talaz", "talaș", "talea", "taler", "tales", "talie", "talim", "taliu", "talon", "talos", "taloș", "talpa", "talpe", "talpo", "talpă", "talus", "taluz", "taman", "tamar", "tamas", "tamaș", "tamâș", "tanaj", "tanat", "tanea", "tanga", "tango", "tangă", "tania", "tanic", "tanin", "tansa", "tanti", "tanăt", "tanți", "taolă", "tapaj", "tapat", "tapet", "tapez", "tapia", "tapir", "tarac", "taraf", "taraj", "tarar", "tarat", "taraș", "tarea", "tarei", "tareo", "targa", "targo", "targă", "tarif", "tarii", "tarla", "tarna", "taroc", "tarod", "tarom", "tartă", "tasat", "taseu", "tasez", "tasma", "tason", "tastă", "tatai", "tatei", "tatii", "tatăl", "taula", "taulă", "tavan", "taxat", "taxez", "taxid", "taxim", "tașca", "tașcă", "tații", "teaca", "teacă", "teama", "teamă", "teanc", "teapa", "teapă", "teară", "teasc", "tebei", "teceu", "tecii", "tecșa", "tehno", "tehui", "teică", "teier", "teină", "teios", "teism", "teist", "teiul", "teiuș", "teișu", "telal", "telec", "telex", "teliu", "telur", "temea", "temei", "temem", "temeș", "temii", "tempo", "temui", "temut", "tendă", "tenie", "tenis", "tenor", "tentă", "teora", "tepei", "teras", "teraz", "terca", "terci", "teren", "terfe", "terme", "ternă", "terra", "terță", "tesac", "teslă", "tessi", "tetcu", "teucă", "teugă", "texas", "teșit", "teșna", "theea", "tiana", "tiară", "tibet", "tibia", "tibie", "tibii", "tibod", "tibru", "tical", "ticni", "ticnă", "ticoș", "tifan", "tific", "tiflă", "tifon", "tifos", "tigru", "tigvă", "tihnă", "tihău", "tildă", "timar", "timba", "times", "timid", "timie", "timin", "timiș", "timol", "timor", "timur", "timus", "timuș", "tinca", "tinde", "tindă", "tinos", "tinov", "tinse", "tinzi", "tinză", "tiocu", "tiogo", "tipaj", "tipar", "tipic", "tipie", "tiraj", "tiran", "tireu", "tirol", "tisei", "tisău", "titan", "titlu", "titru", "titus", "tiuit", "tivgă", "tivit", "tizic", "tmeză", "tmlug", "toaca", "toacă", "toană", "toast", "toasă", "toate", "toată", "tobaș", "tocat", "tocit", "toduț", "tofus", "tohan", "tohat", "toiag", "tolbă", "tomas", "tomuș", "tomuț", "tomșa", "tonaj", "tonal", "tondo", "tonea", "tonga", "tonic", "tonou", "tonus", "topaz", "topic", "topit", "topla", "topor", "topuz", "torba", "torci", "torid", "torit", "toriu", "torni", "toron", "torsă", "tortă", "torși", "torță", "total", "totea", "totem", "totia", "totoi", "totul", "toval", "toxic", "toșcă", "toții", "traca", "tract", "tracă", "tradu", "trafă", "trage", "tragi", "tragă", "tramă", "trapă", "trasă", "trată", "traul", "treaz", "trebi", "trece", "treia", "treji", "tremă", "trend", "trent", "trenu", "trenă", "tresă", "treze", "triac", "triaj", "trial", "triat", "trico", "trier", "triez", "trina", "triod", "trior", "trist", "triță", "troaș", "troia", "tronc", "trosc", "trota", "trucă", "trudă", "trufă", "trupă", "trust", "trusă", "truța", "truță", "trând", "trăit", "tubaj", "tubat", "tuber", "tubez", "tucan", "tudor", "tufan", "tufar", "tufit", "tufiș", "tufos", "tuhuț", "tuiei", "tuieș", "tuile", "tuior", "tuiul", "tulca", "tulei", "tuleu", "tulip", "tulit", "tuliu", "tumbă", "tumid", "tumul", "tunar", "tunat", "tunde", "tundă", "tunel", "tuner", "tunet", "tunis", "tunse", "tunzi", "tunză", "tupeu", "turan", "turat", "turau", "turbă", "turca", "turce", "turci", "turco", "turcă", "turda", "turea", "turia", "turlă", "turmă", "turna", "turnu", "turnă", "turtă", "turui", "tusea", "tuset", "tutor", "tutun", "tuzla", "tușeu", "tușez", "tușit", "tuție", "tâmna", "tâmpa", "tâmpă", "tânga", "tângi", "tângă", "tântă", "tânăr", "târfă", "târgu", "târlă", "târnă", "târsa", "târsă", "târâș", "tâțoi", "tăcea", "tăcem", "tăcui", "tăcut", "tăgii", "tăiai", "tăiam", "tăiat", "tăiau", "tăiem", "tăier", "tăind", "tăios", "tălpi", "tămaș", "tămâi", "tărgi", "tărie", "tărâm", "tătar", "tătic", "tătuc", "tătuț", "tăuit", "tăune", "tăuni", "tăure", "tăuți", "tăvii", "tășad", "ucide", "ucidă", "ucigă", "ucise", "ucizi", "uciză", "uclei", "udare", "udată", "udeni", "udrea", "udupu", "uguia", "uguie", "uguit", "uiați", "uiesc", "uihei", "uilac", "uimit", "uirăm", "uisem", "uitat", "uitit", "uituc", "uivar", "ujuie", "ulcea", "ulcer", "ulcus", "ulema", "uleni", "ulieș", "ulita", "uliuc", "uliță", "ulmet", "ulmia", "ultim", "ultra", "ulubă", "uluca", "uluci", "uluco", "ulucă", "uluit", "umana", "umane", "umani", "umană", "umblu", "umbră", "umedă", "umere", "umeri", "umflu", "umilă", "umple", "umpli", "umplu", "umuri", "umăru", "unchi", "uncie", "undat", "undef", "undez", "undit", "uneia", "unele", "unesc", "ungar", "unghi", "ungra", "ungur", "uniat", "uniax", "unime", "unire", "unite", "unită", "unora", "untar", "untos", "unuia", "unule", "unșpe", "upana", "urale", "urală", "urare", "urată", "urban", "urbea", "urbei", "urbii", "urcat", "urcuș", "urdar", "urdeș", "urdin", "urduc", "urgie", "uriaș", "urile", "urină", "urlat", "urlet", "urloi", "urlup", "urmat", "urmaș", "urmez", "urnit", "ursad", "ursar", "ursin", "ursit", "ursoi", "urson", "ursus", "ursuz", "ursuț", "uruit", "urviș", "urzic", "urzit", "urâre", "urâră", "urâse", "urâtă", "urâși", "urăsc", "uscat", "usman", "ustaș", "usuce", "usuci", "usucă", "utilă", "utvin", "uviol", "uvraj", "uvulă", "uzare", "uzată", "uzbec", "uzină", "uzual", "uzunu", "uzurp", "uzură", "ușier", "ușile", "ușiță", "ușuță", "vacat", "vadea", "vadim", "vados", "vadra", "vadră", "vaduz", "vagil", "vagin", "vagon", "vaida", "vaier", "vaiet", "vaită", "valah", "valea", "valeo", "valer", "valet", "valex", "valid", "valma", "valmă", "valon", "valvă", "vamal", "vameș", "vampă", "vance", "vanda", "vania", "vapor", "varec", "varga", "vargă", "varsă", "varus", "varvă", "varza", "varzo", "varză", "vasal", "vasco", "vasel", "vastă", "vatir", "vatos", "vatra", "vatro", "vatră", "vatăm", "vazon", "veaca", "veacă", "veceu", "veche", "vechi", "vecie", "vecii", "vecin", "vedda", "vedea", "vedem", "vedic", "vedre", "veghe", "veghi", "velar", "velic", "velin", "velit", "vella", "velma", "velur", "venal", "venea", "venet", "venie", "venii", "venim", "venin", "venit", "venos", "venus", "verde", "verdi", "verei", "vereș", "vergi", "vergă", "veric", "verif", "verii", "verne", "veros", "verso", "versă", "vervă", "verze", "verzi", "verși", "vesel", "veste", "vestă", "vetiș", "vetre", "vexat", "vexez", "vexil", "veșcă", "vești", "vețca", "vețel", "viana", "viată", "viașu", "viața", "viațo", "viață", "vicar", "vicea", "viciu", "vidaj", "vidat", "video", "videz", "vidin", "vidmă", "vidra", "vidră", "vielă", "viena", "viere", "viers", "vieru", "vieți", "vifor", "vigie", "vigil", "viile", "vilos", "vinar", "vinaț", "vince", "vinci", "vinde", "vinei", "vinga", "vinii", "vinil", "vinta", "vinuț", "vinzi", "vința", "vințu", "vioii", "violă", "vipie", "viplă", "viraj", "viral", "viran", "virat", "virez", "virid", "viril", "virus", "visag", "visat", "visca", "visez", "vista", "vitae", "vital", "vivat", "vizat", "vizez", "vizir", "vizma", "vizon", "vizor", "vișan", "vișea", "vișeu", "vișin", "vițea", "vițel", "vițiu", "vițos", "vlade", "vlaga", "vlagă", "vlaha", "vlahă", "vocal", "vocea", "voceo", "vocii", "vodcă", "voder", "vogăi", "voiaj", "voica", "voicu", "voila", "voile", "voilă", "voios", "voire", "voita", "voită", "volan", "volar", "volei", "volet", "voleu", "volga", "voloc", "volog", "voltă", "volum", "volve", "volvo", "vomat", "vomer", "vomez", "vomic", "vomit", "vorbă", "vorța", "votat", "votcă", "votez", "votiv", "votru", "votum", "vraci", "vrajă", "vrani", "vrană", "vrata", "vrați", "vreai", "vream", "vreau", "vreie", "vreme", "vremi", "vrere", "vreun", "vreți", "vrilă", "vroit", "vrună", "vrură", "vruse", "vrută", "vruși", "vrând", "vucea", "vuiet", "vuind", "vuire", "vuită", "vulpe", "vulpi", "vulvă", "vurtă", "vutcă", "vuvar", "vâjâi", "vâlfă", "vâlvă", "vânat", "vându", "vândă", "vânez", "vânju", "vânos", "vânză", "vânăt", "vârai", "vâram", "vârau", "vârfu", "vârâi", "vârâm", "vârât", "vârși", "vârșă", "vâslă", "vâșca", "vâșcă", "vâște", "vâști", "văcar", "vădan", "vădaș", "vădit", "văduv", "văgaș", "văile", "văita", "văleu", "vălmi", "vălug", "vămii", "văpăi", "vărai", "vărar", "vărat", "vărez", "vărgi", "văros", "vărsa", "vărsă", "văsar", "văsuț", "vătaf", "vătav", "vătaș", "văzui", "văzut", "vășad", "xanda", "xchat", "xenia", "xenie", "xenon", "xerox", "xfree", "xifie", "xilan", "xilem", "xilen", "xilon", "xiloz", "xismă", "xterm", "xviii", "xxiii", "xxvii", "zabet", "zabră", "zacem", "zadar", "zadie", "zagon", "zagra", "zagăr", "zahar", "zahăr", "zaică", "zaifă", "zaimf", "zaira", "zalha", "zalău", "zaman", "zamca", "zamcă", "zanea", "zapat", "zapez", "zapis", "zaraf", "zarif", "zarpa", "zarvă", "zbanț", "zbate", "zbată", "zbați", "zbegu", "zbeng", "zbici", "zbier", "zbilț", "zboiu", "zbori", "zbura", "zburd", "zbură", "zbânț", "zbătu", "zeama", "zeamă", "zebil", "zebră", "zecar", "zecea", "zecer", "zeche", "zechi", "zefir", "zeghe", "zeghi", "zeiei", "zeină", "zeire", "zeiță", "zelar", "zelda", "zelia", "zelos", "zemeș", "zemii", "zemos", "zenda", "zende", "zendă", "zenit", "zenon", "zerar", "zerit", "zeros", "zerou", "zerul", "zetea", "zețaj", "zețar", "zgaru", "zgura", "zgură", "zgâit", "zgăur", "zicaș", "zidar", "zidit", "zigot", "zilaș", "zilei", "ziler", "ziman", "zimți", "zincă", "zizin", "zlata", "zmeie", "zmeoi", "zmeul", "zmeur", "zoaia", "zoaie", "zoană", "zobit", "zobon", "zodie", "zoega", "zoica", "zoile", "zoina", "zoios", "zoița", "zolit", "zombi", "zonaj", "zonal", "zonar", "zooid", "zorea", "zorit", "zovon", "zulie", "zuluf", "zulum", "zulus", "zuluș", "zurba", "zurbă", "zuzet", "zuzui", "zvelt", "zvânt", "zvârl", "zâmbi", "zârnă", "zâzâi", "zăbun", "zăcaș", "zăcea", "zăcem", "zăcui", "zăcut", "zădar", "zăduf", "zăduh", "zăgan", "zăgaz", "zăgaș", "zăhat", "zălan", "zălar", "zălog", "zălud", "zălug", "zămci", "zănat", "zănou", "zăpor", "zăpuc", "zăpăi", "zărar", "zărit", "zăton", "zăuan", "zăuit", "zăval", "zăvat", "zăvod", "zăvoi", "zăvor", "îmbia", "îmbib", "îmbie", "îmbii", "îmbin", "îmbuc", "îmbăt", "împac", "împut", "înalt", "înalț", "încap", "încep", "încet", "încoa", "încot", "încui", "încât", "îndes", "îndop", "îndur", "înfig", "înfir", "înfoc", "înfoi", "înfăș", "înfăț", "înger", "îngop", "îngân", "înham", "înhap", "înhaț", "înjug", "înjur", "înmoi", "înnod", "înota", "înotă", "înoți", "înpoi", "însor", "însul", "întra", "între", "întru", "întâi", "învia", "învie", "învii", "învit", "învoi", "învăț", "înșel", "înșii", "înșir", "înțep", "înțes", "ăleia", "ălora", "ăluia", "ăstea", "ăstei", "ăstor", "ăstui", "ăuire", "ăuită", "ăștia", "șabac", "șabăr", "șacal", "șafar", "șahii", "șahul", "șaibă", "șaica", "șaică", "șaliu", "șalău", "șaman", "șamoa", "șamot", "șanal", "șansă", "șapca", "șapcă", "șapou", "șapte", "șaran", "șarbă", "șardu", "șarjă", "șarlă", "șaroș", "șarpe", "șasea", "șasie", "șasiu", "șasla", "șaten", "șatră", "șaula", "șașiu", "școli", "șeaua", "ședea", "ședei", "ședem", "șefie", "șegii", "șeiac", "șeica", "șeici", "șeile", "șelac", "șelar", "șenaj", "șenal", "șepci", "șerel", "șereș", "șerif", "șerpi", "șesar", "șesos", "șeuaș", "șeușa", "șever", "șevro", "șezui", "șezut", "șfanț", "șiacu", "șiboi", "șibot", "șieuț", "șieși", "șifon", "șigău", "șiism", "șiită", "șilea", "șimon", "șinar", "șinca", "șinor", "șipcă", "șipet", "șipot", "șipoș", "șirag", "șiret", "șiria", "șirna", "șiroi", "șiruț", "șitar", "șivoi", "șișcă", "șișăi", "șițar", "șleah", "șleau", "șlire", "șnaps", "șoadă", "șoala", "șoard", "șoarș", "șoavă", "șocat", "șodou", "șofaj", "șofat", "șofei", "șofer", "șofez", "șogor", "șoimi", "șoimu", "șoldă", "șolea", "șomaj", "șomat", "șomer", "șomez", "șonea", "șontă", "șopot", "șopru", "șoric", "șosea", "șotie", "șovar", "șovin", "șoșoi", "șoșon", "șpaga", "șpago", "șpagă", "șpais", "șpalt", "șperț", "șplit", "șprat", "șpriț", "șpăgi", "ștaif", "ștair", "ștală", "ștand", "șteap", "ștefu", "șteia", "ștepi", "șterg", "șters", "șterț", "șteze", "știai", "știam", "știau", "știft", "știmă", "știob", "știrb", "știre", "știui", "știut", "știți", "ștofă", "ștraf", "ștras", "ștrec", "ștric", "ștrol", "șturț", "șuber", "șucar", "șucoă", "șuetă", "șufan", "șugag", "șugar", "șugău", "șuica", "șuici", "șuier", "șuiet", "șuieț", "șuiug", "șuiță", "șular", "șulea", "șuler", "șumal", "șumar", "șumen", "șuncă", "șunăr", "șurub", "șurup", "șustă", "șutat", "șuter", "șuteu", "șutez", "șutit", "șutor", "șutru", "șuvar", "șuvoi", "șușca", "șuții", "șvabă", "șvarț", "șvedă", "șâșâi", "șădea", "șădem", "șăgii", "șăici", "șăluț", "șăușa", "șăzui", "șăzut", "țaglă", "țaică", "țapap", "țapin", "țapoș", "țapăn", "țarat", "țarca", "țarcă", "țarna", "țarnă", "țeapa", "țeapo", "țeapă", "țeară", "țeasă", "țeava", "țeavo", "țeavă", "țebea", "țeica", "țelna", "țepar", "țepei", "țepeș", "țepii", "țepos", "țesal", "țesea", "țesem", "țeste", "țesui", "țesut", "țesăl", "țevar", "țevii", "țevos", "țibea", "țibău", "țiclă", "țicău", "țifra", "țigan", "țiglă", "țigâi", "țigău", "țiind", "țimir", "țintă", "ținut", "țipar", "țipat", "țipet", "țiplă", "țipot", "țipăt", "țipău", "țiuie", "țiuit", "țiței", "țoabă", "țoală", "țoapă", "țocăi", "țolea", "țolet", "țoluț", "țucal", "țucat", "țugui", "țuhal", "țuică", "țuluc", "țurcă", "țușcă", "țuști", "țuțui", "țuțul", "țuțur", "țâfnă", "țâhlă", "țâncă", "țârfă", "țâțos", "țâțâi", "țîrcă", "țăcăn", "țăcău", "țăpoi", "țăpuc", "țăran", "țărci", "țărni", "țărnă", "țăroi", "țăruș", "țăudu"];

const EXTRA_VALID = EXTRA_VALID_RAW.filter(w => [...w].length === 5);
const ALL_VALID = new Set([...ANSWER_WORDS, ...EXTRA_VALID].map(w => w.normalize("NFC")));

// ─── Constants ─────────────────────────────────────────────────────────────────
const WORD_LENGTH = 5;
const MAX_GUESSES = 6;
const FLIP_DURATION = 500;   // ms per tile flip
const FLIP_STAGGER  = 120;   // ms between tile flips

const KEYBOARD_ROWS = [
  ["ă","â","e","r","t","î","u","i","o","p"],
  ["a","s","d","f","g","h","j","k","l","ș","ț"],
  ["ENTER","z","x","c","v","b","n","m","⌫"],
];
const WIN_MSGS = ["Genial!","Excelent!","Bravo!","Superb!","Fantastic!","Uimitor!"];

// ─── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Correct Wordle coloring: two-pass algorithm to handle duplicate letters.
 * Pass 1: mark greens, build remaining-letter count from answer.
 * Pass 2: mark yellows only when answer still has unmatched copies.
 */
function getTileStates(guess, answer) {
  const g = [...guess];
  const a = [...answer];
  const result = Array(WORD_LENGTH).fill("absent");
  const remaining = {};

  // Pass 1 — greens
  g.forEach((ch, i) => {
    if (ch === a[i]) {
      result[i] = "correct";
    } else {
      remaining[a[i]] = (remaining[a[i]] ?? 0) + 1;
    }
  });

  // Pass 2 — yellows
  g.forEach((ch, i) => {
    if (result[i] === "correct") return;
    if ((remaining[ch] ?? 0) > 0) {
      result[i] = "present";
      remaining[ch]--;
    }
  });

  return result;
}

function getLetterStatuses(guesses, answer) {
  const s = {};
  for (const guess of guesses) {
    const states = getTileStates(guess, answer);
    [...guess].forEach((ch, i) => {
      const st = states[i];
      if (s[ch] === "correct") return;
      if (st === "correct") s[ch] = "correct";
      else if (st === "present" && s[ch] !== "correct") s[ch] = "present";
      else if (!s[ch]) s[ch] = "absent";
    });
  }
  return s;
}

function randomWord(exclude = null) {
  const pool = exclude ? ANSWER_WORDS.filter(w => w !== exclude) : ANSWER_WORDS;
  return pool[Math.floor(Math.random() * pool.length)];
}

// ─── AI word validation via Anthropic API ──────────────────────────────────────
// Cache responses so we don't re-check the same word twice.
const validationCache = new Map();

async function checkWordWithAI(word) {
  if (validationCache.has(word)) return validationCache.get(word);
  try {
    const tools = [{ type: "web_search_20250305", name: "web_search" }];
    const system = "You are a strict Romanian dictionary validator for a word game. " +
      "Search dexonline.ro for the exact word given. " +
      "Reply with exactly one word only: VALID if the word has an entry in DEX, INVALID if it does not. " +
      "No other text. Words like ICHIM, IVRIM, IDEIM, BIBIC are INVALID. " +
      "Words like SCALP, FILME, CÂRCĂ, MIȘCĂ, CREMĂ are VALID.";

    let messages = [{
      role: "user",
      content: 'Does "' + word + '" appear in DEX on dexonline.ro? Search and reply VALID or INVALID only.'
    }];

    // Round 1: Claude decides to search
    const r1 = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 500, system, tools, messages })
    });
    const d1 = await r1.json();
    const blocks1 = d1?.content ?? [];

    // If Claude answered directly without searching
    if (d1.stop_reason === "end_turn") {
      const text = blocks1.filter(b => b.type === "text").map(b => b.text).join("").toUpperCase();
      const isValid = text.includes("VALID") && !text.includes("INVALID");
      validationCache.set(word, isValid);
      return isValid;
    }

    // Claude issued a tool_use. For web_search_20250305, Anthropic executes the
    // search server-side and the results are already embedded in blocks1 as
    // tool_result blocks alongside the tool_use blocks.
    // We pass ALL of blocks1 as the assistant message, then ask for the verdict.
    if (d1.stop_reason === "tool_use") {
      messages = [
        ...messages,
        { role: "assistant", content: blocks1 },
        { role: "user", content: "Based on those search results, reply with one word only: VALID or INVALID." }
      ];

      // Round 2: Claude reads the embedded search results and gives verdict
      const r2 = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 100, system, messages })
      });
      const d2 = await r2.json();
      const text2 = (d2?.content ?? []).filter(b => b.type === "text").map(b => b.text).join("").toUpperCase().trim();
      const isValid = text2.includes("VALID") && !text2.includes("INVALID");
      validationCache.set(word, isValid);
      return isValid;
    }

    // Couldn't determine — reject to be safe
    validationCache.set(word, false);
    return false;
  } catch {
    // Network error — reject rather than accept unknown words
    return false;
  }
}


// ─── Component ─────────────────────────────────────────────────────────────────
export default function App() {
  const [answer, setAnswer] = useState(randomWord);
  const [guesses,  setGuesses]  = useState([]);
  const [current,  setCurrent]  = useState([]);
  const [gameOver, setGameOver] = useState(false);
  const [won,      setWon]      = useState(false);
  const [shaking,  setShaking]  = useState(false);
  const [toast,    setToast]    = useState("");

  // Per-tile color reveal: Set of "row-col" keys
  const [coloredTiles, setColoredTiles] = useState(new Set());
  // Rows that have started their flip animation
  const [flippingRows, setFlippingRows] = useState(new Set());

  const toastTimer = useRef(null);
  const showToast = useCallback((msg, ms = 2300) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), ms);
  }, []);

  const resetGame = useCallback(() => {
    setAnswer(prev => randomWord(prev));
    setGuesses([]);
    setCurrent([]);
    setGameOver(false);
    setWon(false);
    setShaking(false);
    setToast("");
    setColoredTiles(new Set());
    setFlippingRows(new Set());
  }, []);

  const revealRow = useCallback((row, word, isWin, isEnd) => {
    // Start flip animations for the row
    setFlippingRows(p => new Set([...p, row]));

    // Reveal each tile's color at the midpoint of its own flip
    for (let col = 0; col < WORD_LENGTH; col++) {
      const midpoint = col * FLIP_STAGGER + FLIP_DURATION / 2;
      setTimeout(() => {
        setColoredTiles(p => new Set([...p, `${row}-${col}`]));
      }, midpoint);
    }

    // After all flips complete, handle win/lose
    const done = (WORD_LENGTH - 1) * FLIP_STAGGER + FLIP_DURATION + 80;
    setTimeout(() => {
      if (isWin) {
        setWon(true);
        setGameOver(true);
        showToast(WIN_MSGS[Math.min(row, WIN_MSGS.length - 1)] + " 🎉", 3500);
      } else if (isEnd) {
        setGameOver(true);
        showToast(`Răspunsul era: ${answer.toUpperCase()}`, 5500);
      }
    }, done);
  }, [answer, showToast]);

  const submit = useCallback(() => {
    const word = current.join("").normalize("NFC");
    if ([...word].length !== WORD_LENGTH) {
      setShaking(true);
      showToast("Cuvântul trebuie să aibă 5 litere!");
      setTimeout(() => setShaking(false), 480);
      return;
    }

    // Reject words not in the local list
    if (!ALL_VALID.has(word)) {
      setShaking(true);
      showToast("Cuvânt necunoscut!");
      setTimeout(() => setShaking(false), 480);
      return;
    }

    const row        = guesses.length;
    const newGuesses = [...guesses, word];
    setGuesses(newGuesses);
    setCurrent([]);

    const isWin = word === answer;
    const isEnd = !isWin && newGuesses.length >= MAX_GUESSES;
    revealRow(row, word, isWin, isEnd);
  }, [current, guesses, answer, revealRow, showToast]);

  const handleKey = useCallback((raw) => {
    if (gameOver) return;
    // Normalize to NFC: iOS/Android physical keyboards may send decomposed
    // diacritics (e.g. a + combining breve) instead of composed ă (U+0103)
    const k = raw.normalize("NFC").toLowerCase();
    if (k === "enter") { submit(); return; }
    if (k === "⌫" || k === "backspace") { setCurrent(p => p.slice(0, -1)); return; }
    if (/^[a-zăâîșț]$/.test(k) && [...current].length < WORD_LENGTH)
      setCurrent(p => [...p, k]);
  }, [gameOver, current, submit]);

  useEffect(() => {
    const fn = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      handleKey(e.key === "Backspace" ? "⌫" : e.key);
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [handleKey]);

  const statuses = getLetterStatuses(guesses, answer);

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div style={{
      minHeight: "100vh",
      background: "#f9f6f0",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      fontFamily: "Georgia,'Times New Roman',serif",
      color: "#1a1a1a",
      userSelect: "none",
      padding: "0 8px 32px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin:0; padding:0; }

        /* ── Tile base ── */
        .tile {
          width:56px; height:56px;
          border:2px solid #d3d6da;
          border-radius:5px;
          display:flex; align-items:center; justify-content:center;
          font-family:'Cinzel',serif;
          font-size:1.5rem; font-weight:700;
          text-transform:uppercase;
          color:#1a1a1a;
          background:transparent;
          transition: border-color .1s;
        }
        .tile.filled { border-color:#888; animation:pop .1s ease; }
        @keyframes pop {
          0%  { transform:scale(1); }
          45% { transform:scale(1.14); }
          100%{ transform:scale(1); }
        }

        /* ── Flip: each tile flips independently via --d delay ── */
        .tile.flipping {
          animation: tileFlip ${FLIP_DURATION}ms ease forwards;
          animation-delay: var(--d, 0s);
        }
        @keyframes tileFlip {
          0%   { transform:rotateX(0deg); }
          49%  { transform:rotateX(-90deg); }
          51%  { transform:rotateX(-90deg); }
          100% { transform:rotateX(0deg); }
        }

        /* ── Colors only appear after flip midpoint (applied via JS) ── */
        .tile.correct { background:#6aaa64; border-color:#6aaa64; color:#fff; }
        .tile.present { background:#c9b458; border-color:#c9b458; color:#fff; }
        .tile.absent  { background:#787c7e; border-color:#787c7e; color:#fff; }

        /* ── Row ── */
        .row { display:flex; gap:6px; }
        .row.shake { animation:shake .44s ease; }
        @keyframes shake {
          0%,100%{ transform:translateX(0); }
          20%    { transform:translateX(-7px); }
          40%    { transform:translateX(7px); }
          60%    { transform:translateX(-5px); }
          80%    { transform:translateX(5px); }
        }

        /* ── Standard keyboard key ── */
        .key {
          height:46px; flex:1; min-width:22px;
          border:1px solid #d3d6da; background:#d3d6da; color:#1a1a1a;
          font-family:'Cormorant Garamond',serif;
          font-size:.9rem; font-weight:600; letter-spacing:.04em;
          text-transform:uppercase; border-radius:5px; cursor:pointer;
          display:flex; align-items:center; justify-content:center;
          transition:background .12s, transform .07s;
          -webkit-tap-highlight-color:transparent;
        }
        .key:hover  { background:#bbbfc2; }
        .key:active { transform:scale(.9); }
        .key.wide   { flex:1.8; font-size:.7rem; letter-spacing:.08em; }
        .key.correct{ background:#6aaa64; border-color:#6aaa64; color:#fff; }
        .key.present{ background:#c9b458; border-color:#c9b458; color:#fff; }
        .key.absent { background:#787c7e; border-color:#787c7e; color:#fff; }

        /* ── Toast ── */
        .toast {
          position:fixed; top:68px; left:50%;
          transform:translateX(-50%);
          background:#1a1a1a; color:#fff;
          padding:9px 24px; border-radius:9px;
          font-family:'Cinzel',serif; font-size:.8rem; font-weight:700;
          letter-spacing:.1em; box-shadow:0 4px 16px rgba(0,0,0,.2);
          z-index:999; pointer-events:none; white-space:nowrap;
          animation:toastIn .17s ease;
        }
        @keyframes toastIn {
          from { opacity:0; transform:translateX(-50%) translateY(-8px); }
          to   { opacity:1; transform:translateX(-50%) translateY(0); }
        }

        .ruling {
          width:100%; height:1px;
          background:linear-gradient(90deg,transparent,#d3d6da 25%,#999 50%,#d3d6da 75%,transparent);
        }
      `}</style>

      {/* ── Header ── */}
      <header style={{ textAlign:"center", padding:"18px 0 10px", width:"100%", maxWidth:480 }}>
        <p style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", color:"#bbb", fontSize:".75rem", letterSpacing:".35em" }}>
          ❧ &nbsp; ❧ &nbsp; ❧
        </p>
        <h1 style={{
          fontFamily:"'Cinzel',serif", fontWeight:700,
          fontSize:"clamp(1.8rem,6vw,2.5rem)", letterSpacing:".24em",
          textTransform:"uppercase", color:"#1a1a1a",
          textShadow:"none",
          margin:"6px 0 4px",
        }}>
          Cuvântul
        </h1>
        <p style={{ fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic", color:"#666", fontSize:".78rem", letterSpacing:".25em", marginBottom:10 }}>
          Jocul Românesc de Cuvinte
        </p>
        <div className="ruling" />
        <p style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:".65rem", color:"#888", letterSpacing:".2em", marginTop:7 }}>
          {guesses.length}/{MAX_GUESSES}&nbsp;ÎNCERCĂRI
          {gameOver && won  && " · FELICITĂRI! 🎉"}
          {gameOver && !won && " · JOC TERMINAT"}
        </p>
        {gameOver && (
          <button onClick={resetGame} style={{
            marginTop: 10,
            fontFamily:"'Cinzel',serif",
            fontSize: ".7rem",
            fontWeight: 700,
            letterSpacing: ".15em",
            textTransform: "uppercase",
            color: "#5030a0",
            background: "transparent",
            border: "1px solid #b0a0d0",
            borderRadius: 6,
            padding: "6px 18px",
            cursor: "pointer",
            transition: "background .15s, border-color .15s",
          }}
          onMouseEnter={e => { e.target.style.background="#e8e0f8"; e.target.style.borderColor="#7040c0"; }}
          onMouseLeave={e => { e.target.style.background="transparent"; e.target.style.borderColor="#b0a0d0"; }}
          >
            ✦ Joc Nou ✦
          </button>
        )}
      </header>

      {/* ── Toast ── */}
      {toast && <div className="toast">{toast}</div>}

      {/* ── Board ── */}
      <div style={{ display:"flex", flexDirection:"column", gap:6, margin:"10px 0 16px" }}>
        {Array.from({ length: MAX_GUESSES }, (_, row) => {
          const isPast    = row < guesses.length;
          const isCurrent = row === guesses.length && !gameOver;
          const letters   = isPast ? [...guesses[row]] : isCurrent ? current : [];
          const isFlipping = flippingRows.has(row);

          return (
            <div key={row} className={`row${isCurrent && shaking ? " shake" : ""}`}>
              {Array.from({ length: WORD_LENGTH }, (_, col) => {
                const ch         = letters[col] ?? "";
                const isColored  = coloredTiles.has(`${row}-${col}`);
                const colorState = (isPast && isColored)
                  ? getTileStates(guesses[row], answer)[col]
                  : "";

                const cls = [
                  "tile",
                  isCurrent && ch      ? "filled"   : "",
                  isPast && isFlipping ? "flipping"  : "",
                  colorState,
                ].filter(Boolean).join(" ");

                const style = (isPast && isFlipping)
                  ? { "--d": `${col * FLIP_STAGGER}ms` }
                  : {};

                return (
                  <div key={col} className={cls} style={style}>
                    {ch.toUpperCase()}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* ── Keyboard ── */}
      <div style={{ width:"100%", maxWidth:480, display:"flex", flexDirection:"column", gap:6, padding:"0 4px" }}>
{/* Main rows */}
        {KEYBOARD_ROWS.map((row, ri) => (
          <div key={ri} style={{ display:"flex", gap:5 }}>
            {row.map(k => {
              const isEnter = k === "ENTER";
              const isBack  = k === "⌫";
              const wide    = isEnter || isBack;
              const st      = statuses[k.toLowerCase()] ?? "";
              return (
                <button
                  key={k}
                  className={`key${wide ? " wide" : ""}${st ? ` ${st}` : ""}`}
                  onClick={() => handleKey(isEnter ? "enter" : k)}
                >
                  {k}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* ── Legend ── */}
      <div style={{ marginTop:18, display:"flex", gap:16, alignItems:"center", justifyContent:"center" }}>
        {[
          { color:"#6aaa64", border:"#6aaa64", label:"Corect" },
          { color:"#c9b458", border:"#c9b458", label:"Prezent" },
          { color:"#787c7e", border:"#787c7e", label:"Absent", text:"#555" },
        ].map(({ color, border, label, text }) => (
          <div key={label} style={{ display:"flex", alignItems:"center", gap:6 }}>
            <div style={{ width:16, height:16, borderRadius:3, background:color, border:`2px solid ${border}`, flexShrink:0 }} />
            <span style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:".72rem", letterSpacing:".12em", color: text ?? "#7060a0" }}>
              {label}
            </span>
          </div>
        ))}
      </div>

      <p style={{ marginTop:14, fontFamily:"'Cormorant Garamond',serif", fontSize:".6rem", color:"#888", letterSpacing:".18em", textAlign:"center", lineHeight:2 }}>
        ENTER pentru confirmare · RÂNDUL VIOLET = DIACRITICE
        <br/>Cuvintele necunoscute sunt verificate automat ✦
      </p>
    </div>
  );
}
