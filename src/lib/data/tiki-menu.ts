import type { Category } from '$lib/types/cocktails';

import ANCIENT_MARINER from '$lib/data/cocktails/ancient-mariner';
import COBRAS_FANG from '$lib/data/cocktails/cobras-fang';
import GILDA from '$lib/data/cocktails/gilda';
import HURRICANE from '$lib/data/cocktails/hurricane';
import IRON_RANGER from '$lib/data/cocktails/iron-ranger';
import JUNGLE_BIRD from '$lib/data/cocktails/jungle-bird';
import MAI_TAI from '$lib/data/cocktails/mai-tai';
import NORWEIGAN_PARALYSIS from '$lib/data/cocktails/norwegian-paralysis';
import PAINKILLER from '$lib/data/cocktails/painkiller';
import DESERT_DREAMS from '$lib/data/cocktails/desert-dreams';
import SATURN from '$lib/data/cocktails/saturn';
import SINGAPORE_SLING from '$lib/data/cocktails/singapore-sling';
import ZOMBIE from '$lib/data/cocktails/zombie';
import THREE_DOTS_AND_A_DASH from '$lib/data/cocktails/three-dots-and-a-dash';
import QUEENS_PARK_SWIZZLE from '$lib/data/cocktails/queens-park-swizzle';
import NAVY_GROG from '$lib/data/cocktails/navy-grog';
import MISSIONARYS_DOWNFALL from '$lib/data/cocktails/missionarys-downfall';
import TRADEWINDS from './cocktails/tradewinds';

export const categories: Category[] = [
	{
		title: 'Bright and Tropical',
		bgColors: {
			primary: '#dcfce7',
			secondary: '#f0fdf4',
			tertiary: '#ecfdf5',
			variationText: '#166534'
		},
		cocktails: [
			MISSIONARYS_DOWNFALL,
			PAINKILLER,
			JUNGLE_BIRD,
			HURRICANE,
			ANCIENT_MARINER,
			TRADEWINDS
		]
	},
	{
		title: 'Bold and Boozy',
		bgColors: {
			primary: '#fae8ff',
			secondary: '#fce7f3',
			tertiary: '#fdf2f8',
			variationText: '#581c87'
		},
		cocktails: [QUEENS_PARK_SWIZZLE, NAVY_GROG, MAI_TAI, COBRAS_FANG, THREE_DOTS_AND_A_DASH, ZOMBIE]
	},
	{
		title: 'Not Just Rum',
		bgColors: {
			primary: '#fff7ed',
			secondary: '#ffedd5',
			tertiary: '#fef3c7',
			variationText: '#9a3412'
		},
		cocktails: [SINGAPORE_SLING, SATURN, IRON_RANGER, GILDA, DESERT_DREAMS, NORWEIGAN_PARALYSIS]
	}
];
