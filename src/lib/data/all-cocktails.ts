import type { Cocktail } from '$lib/types/cocktails';

// Import all cocktail data
import ALASKA from '$lib/data/cocktails/alaska';
import ALOE_BLACK from '$lib/data/cocktails/aloe-black';
import AMALFI_SPRITZ from '$lib/data/cocktails/amalfi-spritz';
import AMARETTO_SOUR from '$lib/data/cocktails/amaretto-sour';
import AMERICAN_TRILOGY from '$lib/data/cocktails/american-trilogy';
import AMERICANO from '$lib/data/cocktails/americano';
import ANCIENT_MARINER from '$lib/data/cocktails/ancient-mariner';
import AULANI_TROPICAL_MAI_TAI from '$lib/data/cocktails/aulani-tropical-mai-tai';
import AZALEA from '$lib/data/cocktails/azalea';
import BARREL_OF_MISCHIEF from '$lib/data/cocktails/barrel-of-mischief';
import BATANGA from '$lib/data/cocktails/batanga';
import BITTER_GIUSEPPE from '$lib/data/cocktails/bitter-giuseppe';
import BLACK_FOREST_CAKE from '$lib/data/cocktails/black-forest-cake';
import BOULEVARDIER from '$lib/data/cocktails/boulevardier';
import BRAMBLE from '$lib/data/cocktails/bramble';
import BRANDY_ALEXANDER from '$lib/data/cocktails/brandy-alexander';
import BRANDY_CRUSTA from '$lib/data/cocktails/brandy-crusta';
import CAIPIRINHA from '$lib/data/cocktails/caipirinha';
import CARAJILLO from '$lib/data/cocktails/carajillo';
import CARAJILLO_OLD_FASHIONED from '$lib/data/cocktails/carajillo-old-fashioned';
import CARAMEL_APPLE_SPICE from '$lib/data/cocktails/caramel-apple-spice';
import CANELAZO from '$lib/data/cocktails/canelazo';
import CHAMPAGNE_COCKTAIL from '$lib/data/cocktails/champagne-cocktail';
import CHARTREUSE_SWIZZLE from '$lib/data/cocktails/chartreuse-swizzle';
import CHOCOLATE_COVERED_CHERRIES from '$lib/data/cocktails/chocolate-covered-cherries';
import CHRISTMAS_BOMB from '$lib/data/cocktails/christmas-bomb';
import CLOVER_CLUB from '$lib/data/cocktails/clover-club';
import COBRAS_FANG from '$lib/data/cocktails/cobras-fang';
import CONFERENCE from '$lib/data/cocktails/conference';
import CORN_N_OIL from '$lib/data/cocktails/corn-n-oil';
import COSMOPOLITAN from '$lib/data/cocktails/cosmopolitan';
import COUNT_MAST from '$lib/data/cocktails/count-mast';
import CUBA_LIBRE from '$lib/data/cocktails/cuba-libre';
import DAIQUIRI from '$lib/data/cocktails/daiquiri';
import DARK_N_STORMY from '$lib/data/cocktails/dark-n-stormy';
import DEAR_LUKEY from '$lib/data/cocktails/dear-lukey';
import DEMERARA_DRY_FLOAT from '$lib/data/cocktails/demerara-dry-float';
import DESERT_DREAMS from '$lib/data/cocktails/desert-dreams';
import DIVISION_BELL from '$lib/data/cocktails/division-bell';
import DONGA_PUNCH from '$lib/data/cocktails/donga-punch';
import DR_FUNK from '$lib/data/cocktails/dr-funk';
import EL_DIABLO from '$lib/data/cocktails/el-diablo';
import EL_PRESIDENTE from '$lib/data/cocktails/el-presidente';
import ESPRESSO_MARTINI from '$lib/data/cocktails/espresso-martini';
import FANCY_FREE from '$lib/data/cocktails/fancy-free';
import FAST_AND_FESTIVE from '$lib/data/cocktails/fast-and-festive';
import FERNET_CON_COCA from '$lib/data/cocktails/fernet-con-coca';
import FORBIDDEN_FRUIT from '$lib/data/cocktails/forbidden-fruit';
import FOREST_SPIRIT from '$lib/data/cocktails/forest-spirit';
import FOXY_BABY from '$lib/data/cocktails/foxy-baby';
import FRENCH_75 from '$lib/data/cocktails/french-75';
import HEMINGWAY_DAIQUIRI from '$lib/data/cocktails/hemingway-daiquiri';
import GILDA from '$lib/data/cocktails/gilda';
import GILDED_ROSE from '$lib/data/cocktails/gilded-rose';
import GIN_AND_TONIC from '$lib/data/cocktails/gin-and-tonic';
import GIN_BASIL_SMASH from '$lib/data/cocktails/gin-basil-smash';
import GLUHWEIN from '$lib/data/cocktails/gluhwein';
import GODFATHER from '$lib/data/cocktails/godfather';
import GRASSHOPPER from '$lib/data/cocktails/grasshopper';
import HEX_APPEAL from '$lib/data/cocktails/hex-appeal';
import HIGHLAND_COFFEE from '$lib/data/cocktails/highland-coffee';
import HOLLAND_HOUSE from '$lib/data/cocktails/holland-house';
import HOTEL_NACIONAL from '$lib/data/cocktails/hotel-nacional';
import HOT_TODDY from '$lib/data/cocktails/hot-toddy';
import HUGO_SPRITZ from '$lib/data/cocktails/hugo-spritz';
import HURRICANE from '$lib/data/cocktails/hurricane';
import IMPROVED_HOLLAND_GIN_COCKTAIL from '$lib/data/cocktails/improved-holland-gin-cocktail';
import IRON_RANGER from '$lib/data/cocktails/iron-ranger';
import JACK_ROSE from '$lib/data/cocktails/jack-rose';
import JAGER_OLD_FASHIONED from '$lib/data/cocktails/jager-old-fashioned';
import JET_PILOT from '$lib/data/cocktails/jet-pilot';
import JINGLE_BIRD from '$lib/data/cocktails/jingle-bird';
import JUNGLE_BIRD from '$lib/data/cocktails/jungle-bird';
import KING_OF_KINGS from '$lib/data/cocktails/king-of-kings';
import KIR_ROYALE from '$lib/data/cocktails/kir-royale';
import KIRSCHWASSER_PUNCH from '$lib/data/cocktails/kirschwasser-punch';
import KOLAWEIZEN from '$lib/data/cocktails/kolaweizen';
import LAST_WORD from '$lib/data/cocktails/last-word';
import LEMON_DROP from '$lib/data/cocktails/lemon-drop';
import LOGGY_CAB from '$lib/data/cocktails/loggy-cab';
import LOST_LAKE from '$lib/data/cocktails/lost-lake';
import MAI_TAI from '$lib/data/cocktails/mai-tai';
import MANHATTAN from '$lib/data/cocktails/manhattan';
import MARGARITA from '$lib/data/cocktails/margarita';
import MARTINEZ from '$lib/data/cocktails/martinez';
import MARTINI from '$lib/data/cocktails/martini';
import MERRY_MULE from '$lib/data/cocktails/merry-mule';
import MICHELADA from '$lib/data/cocktails/michelada';
import MIDNIGHT_CARRIAGE from '$lib/data/cocktails/midnight-carriage';
import MIMOSA from '$lib/data/cocktails/mimosa';
import MINT_JULEP from '$lib/data/cocktails/mint-julep';
import MISSIONARYS_DOWNFALL from '$lib/data/cocktails/missionarys-downfall';
import MOJITO from '$lib/data/cocktails/mojito';
import MONTE_CARLO from '$lib/data/cocktails/monte-carlo';
import MOONWELL from '$lib/data/cocktails/moonwell';
import NAKED_AND_FAMOUS from '$lib/data/cocktails/naked-and-famous';
import NAUTILUS from '$lib/data/cocktails/nautilus';
import NAVY_GROG from '$lib/data/cocktails/navy-grog';
import NEGRONI from '$lib/data/cocktails/negroni';
import NEGRONI_BIANCO_BERGAMOTTO from '$lib/data/cocktails/negroni-bianco-bergamotto';
import NIGHT_FLIGHT from '$lib/data/cocktails/night-flight';
import NORWEIGAN_PARALYSIS from '$lib/data/cocktails/norwegian-paralysis';
import OAXACA_OLD_FASHIONED from '$lib/data/cocktails/oaxaca-old-fashioned';
import OLD_FASHIONED from '$lib/data/cocktails/old-fashioned';
import PAINKILLER from '$lib/data/cocktails/painkiller';
import PALOMA from '$lib/data/cocktails/paloma';
import PAPER_PLANE from '$lib/data/cocktails/paper-plane';
import PENICILLIN from '$lib/data/cocktails/penicillin';
import PIMMS_CUP from '$lib/data/cocktails/pimms-cup';
import PINA_VERDE from '$lib/data/cocktails/pina-verde';
import PINEAPPLE_POTION from '$lib/data/cocktails/pineapple-potion';
import PIRANHA_POOL from '$lib/data/cocktails/piranha-pool';
import PLANTERS_PUNCH from '$lib/data/cocktails/planters-punch';
import PLUNDERERS_PUNCH from '$lib/data/cocktails/plunderers-punch';
import PORT_LIGHT from '$lib/data/cocktails/port-light';
import PUMPKIN_BOMB from '$lib/data/cocktails/pumpkin-bomb';
import QUEENS_PARK_SWIZZLE from '$lib/data/cocktails/queens-park-swizzle';
import RADLER from '$lib/data/cocktails/radler';
import RAMOS_GIN_FIZZ from '$lib/data/cocktails/ramos-gin-fizz';
import RATTLE_SKULL from '$lib/data/cocktails/rattle-skull';
import REVOLVER from '$lib/data/cocktails/revolver';
import ROSE_COCKTAIL from '$lib/data/cocktails/rose-cocktail';
import RUDOLPHS_NOSE from '$lib/data/cocktails/rudolphs-nose';
import RUM_BARREL from '$lib/data/cocktails/rum-barrel';
import RUM_OLD_FASHIONED from '$lib/data/cocktails/rum-old-fashioned';
import RUM_RUNNER from '$lib/data/cocktails/rum-runner';
import RUSSIAN_SPRING_PUNCH from '$lib/data/cocktails/russian-spring-punch';
import SALTY_DOG from '$lib/data/cocktails/salty-dog';
import SANGRIA from '$lib/data/cocktails/sangria';
import SATURN from '$lib/data/cocktails/saturn';
import SAZERAC from '$lib/data/cocktails/sazerac';
import SIPPIN_SANTA from '$lib/data/cocktails/sippin-santa';
import SEA_LEGS from '$lib/data/cocktails/sea-legs';
import SHARKS_TOOTH from '$lib/data/cocktails/sharks-tooth';
import SIDECAR from '$lib/data/cocktails/sidecar';
import SILENT_NIGHTCAP from '$lib/data/cocktails/silent-nightcap';
import SINGAPORE_SLING from '$lib/data/cocktails/singapore-sling';
import SLAP_N_PICKLE from '$lib/data/cocktails/slap-n-pickle';
import SPAGHETT from '$lib/data/cocktails/spaghett';
import SPRITZ from '$lib/data/cocktails/spritz';
import SURFER_ON_ACID from '$lib/data/cocktails/surfer-on-acid';
import THREE_DOTS_AND_A_DASH from '$lib/data/cocktails/three-dots-and-a-dash';
import TI_PUNCH from '$lib/data/cocktails/ti-punch';
import TIA_MIA from '$lib/data/cocktails/tia-mia';
import TIDAL_TERROR from '$lib/data/cocktails/tidal-terror';
import TOM_AND_JERRY from '$lib/data/cocktails/tom-and-jerry';
import TORONTO from '$lib/data/cocktails/toronto';
import TRADEWINDS from '$lib/data/cocktails/tradewinds';
import TRATTO_LIMONCELLO_COCKTAIL from '$lib/data/cocktails/tratto-limoncello-cocktail';
import TRINIDAD_SOUR from '$lib/data/cocktails/trinidad-sour';
import UNDER_THE_MISTLETOE from '$lib/data/cocktails/under-the-mistletoe';
import VERACRUZ from '$lib/data/cocktails/veracruz';
import VIEUX_CARRE from '$lib/data/cocktails/vieux-carre';
import WHISKEY_GINGER from '$lib/data/cocktails/whiskey-ginger';
import WHISKEY_SOUR from '$lib/data/cocktails/whiskey-sour';
import WIDOWS_KISS from '$lib/data/cocktails/widows-kiss';
import WISCONSIN_OLD_FASHIONED from '$lib/data/cocktails/wisconsin-old-fashioned';
import WRAY_AND_TING from '$lib/data/cocktails/wray-and-ting';
import YULE_TIDE from '$lib/data/cocktails/yule-tide';
import ZOMBIE from '$lib/data/cocktails/zombie';

// Create array of all cocktails (sorted alphabetically)
export const allCocktails: Cocktail[] = [
	ALASKA,
	ALOE_BLACK,
	AMALFI_SPRITZ,
	AMARETTO_SOUR,
	AMERICAN_TRILOGY,
	AMERICANO,
	ANCIENT_MARINER,
	AULANI_TROPICAL_MAI_TAI,
	AZALEA,
	BARREL_OF_MISCHIEF,
	BATANGA,
	BITTER_GIUSEPPE,
	BLACK_FOREST_CAKE,
	BOULEVARDIER,
	BRAMBLE,
	BRANDY_ALEXANDER,
	BRANDY_CRUSTA,
	CAIPIRINHA,
	CARAJILLO,
	CARAJILLO_OLD_FASHIONED,
	CARAMEL_APPLE_SPICE,
	CANELAZO,
	CHAMPAGNE_COCKTAIL,
	CHARTREUSE_SWIZZLE,
	CHOCOLATE_COVERED_CHERRIES,
	CHRISTMAS_BOMB,
	CLOVER_CLUB,
	COBRAS_FANG,
	CONFERENCE,
	CORN_N_OIL,
	COSMOPOLITAN,
	COUNT_MAST,
	CUBA_LIBRE,
	DAIQUIRI,
	DARK_N_STORMY,
	DEAR_LUKEY,
	DEMERARA_DRY_FLOAT,
	DESERT_DREAMS,
	DIVISION_BELL,
	DONGA_PUNCH,
	DR_FUNK,
	EL_DIABLO,
	EL_PRESIDENTE,
	ESPRESSO_MARTINI,
	FANCY_FREE,
	FAST_AND_FESTIVE,
	FERNET_CON_COCA,
	FOXY_BABY,
	FRENCH_75,
	FORBIDDEN_FRUIT,
	FOREST_SPIRIT,
	HEMINGWAY_DAIQUIRI,
	GILDA,
	GILDED_ROSE,
	GIN_AND_TONIC,
	GIN_BASIL_SMASH,
	GLUHWEIN,
	GODFATHER,
	GRASSHOPPER,
	HEX_APPEAL,
	HIGHLAND_COFFEE,
	HOLLAND_HOUSE,
	HOTEL_NACIONAL,
	HOT_TODDY,
	HUGO_SPRITZ,
	HURRICANE,
	IMPROVED_HOLLAND_GIN_COCKTAIL,
	IRON_RANGER,
	JACK_ROSE,
	JAGER_OLD_FASHIONED,
	JET_PILOT,
	JINGLE_BIRD,
	JUNGLE_BIRD,
	KING_OF_KINGS,
	KIR_ROYALE,
	KIRSCHWASSER_PUNCH,
	KOLAWEIZEN,
	LAST_WORD,
	LEMON_DROP,
	LOGGY_CAB,
	LOST_LAKE,
	MAI_TAI,
	MANHATTAN,
	MARGARITA,
	MARTINEZ,
	MARTINI,
	MERRY_MULE,
	MICHELADA,
	MIDNIGHT_CARRIAGE,
	MIMOSA,
	MINT_JULEP,
	MISSIONARYS_DOWNFALL,
	MOJITO,
	MONTE_CARLO,
	MOONWELL,
	NAKED_AND_FAMOUS,
	NAUTILUS,
	NAVY_GROG,
	NEGRONI,
	NEGRONI_BIANCO_BERGAMOTTO,
	NIGHT_FLIGHT,
	NORWEIGAN_PARALYSIS,
	OAXACA_OLD_FASHIONED,
	OLD_FASHIONED,
	PAINKILLER,
	PALOMA,
	PAPER_PLANE,
	PENICILLIN,
	PIMMS_CUP,
	PINA_VERDE,
	PINEAPPLE_POTION,
	PIRANHA_POOL,
	PLANTERS_PUNCH,
	PLUNDERERS_PUNCH,
	PORT_LIGHT,
	PUMPKIN_BOMB,
	QUEENS_PARK_SWIZZLE,
	RADLER,
	RAMOS_GIN_FIZZ,
	RATTLE_SKULL,
	REVOLVER,
	ROSE_COCKTAIL,
	RUDOLPHS_NOSE,
	RUM_BARREL,
	RUM_OLD_FASHIONED,
	RUM_RUNNER,
	RUSSIAN_SPRING_PUNCH,
	SALTY_DOG,
	SANGRIA,
	SATURN,
	SAZERAC,
	SEA_LEGS,
	SHARKS_TOOTH,
	SIDECAR,
	SIPPIN_SANTA,
	SILENT_NIGHTCAP,
	SINGAPORE_SLING,
	SLAP_N_PICKLE,
	SPAGHETT,
	SPRITZ,
	SURFER_ON_ACID,
	THREE_DOTS_AND_A_DASH,
	TI_PUNCH,
	TIA_MIA,
	TIDAL_TERROR,
	TOM_AND_JERRY,
	TORONTO,
	TRADEWINDS,
	TRATTO_LIMONCELLO_COCKTAIL,
	TRINIDAD_SOUR,
	UNDER_THE_MISTLETOE,
	VERACRUZ,
	VIEUX_CARRE,
	WHISKEY_GINGER,
	WHISKEY_SOUR,
	WIDOWS_KISS,
	WISCONSIN_OLD_FASHIONED,
	WRAY_AND_TING,
	YULE_TIDE,
	ZOMBIE
].sort((a, b) => a.title.localeCompare(b.title));

// Create a map of all cocktails by slug for quick lookups
export const cocktailsBySlug = new Map<string, Cocktail>(
	allCocktails.map((cocktail) => [cocktail.slug, cocktail])
);
