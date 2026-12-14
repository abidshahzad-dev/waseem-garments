import type { Department } from './types';

/**
 * Which departments the shop is selling right now.
 *
 * The shop launches with kidswear only (girls, boys and baby, 0–12 years).
 * Women's and men's pages, menus, filters and size charts are already built and
 * stay hidden until their department is added here. To open them later:
 *   1. add 'women', 'men' (and 'unisex' if you sell pieces for both) to the list below,
 *   2. add their products in the dashboard,
 *   3. redeploy.
 */
export const OPEN_DEPARTMENTS: readonly Department[] = ['girls', 'boys', 'baby'];

export const isOpenDepartment = (d: string): boolean => (OPEN_DEPARTMENTS as readonly string[]).includes(d);

/** True while only kidswear is on sale — switches the menus and wording to kids. */
export const KIDS_ONLY = !OPEN_DEPARTMENTS.some((d) => d === 'women' || d === 'men' || d === 'unisex');
