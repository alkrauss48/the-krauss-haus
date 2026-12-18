import type { SectionColor } from './colors';
import { CocktailMethod } from '../enums/methods';
import type { Tag } from './tags';
import type { IngredientItem } from './ingredients';
import type { ServedIn } from '$lib/enums/served-in';
import { Ice } from '../enums/ice';
import type { Bartender } from './bartenders';

export interface CocktailVariant {
	name: string;
	ingredients?: (string | IngredientItem)[];
	images: string[];
}

export interface Cocktail {
	title: string;
	subtitle?: string;
	description: string;
	imagePath: string;
	thumbnailImagePath: string;
	slug: string;
	ingredients?: (string | IngredientItem)[];
	method?: CocktailMethod;
	servedIn?: ServedIn;
	ice?: Ice;
	hasStraw?: boolean;
	servings?: number;
	/**
	 * What one serving holds once it's made, in fl oz, ice and all. Set it only when the estimate
	 * from the spec would be wrong: a blended drink, say, whose ice is weighed out rather than
	 * left to the usual dilution. Strength is then worked out against this volume.
	 */
	volumeOz?: number;
	variations?: CocktailVariant[];
	notes?: string;
	tags?: Tag[];
	createdBy?: Bartender;
}

export interface Category {
	title: string;
	bgColors: SectionColor;
	cocktails: Cocktail[];
}

export interface SectionColors {
	featured: string[];
	mommy: string[];
	daddy: string[];
	cyrus: string[];
	lucas: string[];
}
