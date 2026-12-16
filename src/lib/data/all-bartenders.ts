import type { Bartender } from '$lib/types/bartenders';

import AARON_KRAUSS from '$lib/data/bartenders/aaron-krauss';
import BRIAN_MILLER from '$lib/data/bartenders/brian-miller';
import DICK_BRADSELL from '$lib/data/bartenders/dick-bradsell';
import DONN_THE_BEACHCOMBER from '$lib/data/bartenders/donn-beach';
import GIUSEPPE_GONZALEZ from '$lib/data/bartenders/giuseppe-gonzalez';
import JEFF_BEACHBUM_BERRY from '$lib/data/bartenders/jeff-beachbum-berry';
import PHIL_WARD from '$lib/data/bartenders/phil-ward';
import SAM_ROSS from '$lib/data/bartenders/sam-ross';
import ERICK_CASTRO from '$lib/data/bartenders/erick-castro';
import TRADER_VIC from '$lib/data/bartenders/trader-vic';

export const allBartenders: Bartender[] = [
	AARON_KRAUSS,
	BRIAN_MILLER,
	DICK_BRADSELL,
	DONN_THE_BEACHCOMBER,
	GIUSEPPE_GONZALEZ,
	JEFF_BEACHBUM_BERRY,
	PHIL_WARD,
	SAM_ROSS,
	ERICK_CASTRO,
	TRADER_VIC
].sort((a, b) => a.name.localeCompare(b.name));

export const bartendersBySlug = new Map<string, Bartender>(
	allBartenders.map((bartender) => [bartender.slug, bartender])
);
