/**
 * Everything a visitor can tune. Weights are relative (only their ratios matter); 0 removes
 * a dimension. The UI sliders run 0–100, so the defaults are on that scale. The defaults are the published ranking.
 */
export interface Settings {
	weights: {
		/** Dominance: peak/longevity blend. */
		D: number;
		/** Practitioner pool. */
		P: number;
		/** Country breadth. */
		B: number;
		/** Economic pull (talent magnet). */
		E: number;
		/** Cultural impact. */
		C: number;
	};
	/** Peak share of dominance, 0–1 (the rest is longevity). */
	peakBalance: number;
	/** Era correction, 0–1: how strongly pre-TV-money careers have E pulled to the baseline (down for today's rich sports, up for poor ones). */
	eraCorrection: number;
	/** Field-depth adjustment, 0–1: how strongly a thin historical field discounts P and B. */
	fieldDepth: number;
}

export const DEFAULT_SETTINGS: Settings = {
	weights: { D: 50, P: 25, B: 25, E: 0, C: 0 },
	// 85% peak: once longevity is judged against each sport's normal career (rubric "Longevity"),
	// a quarter of the weight let a long career outweigh a far higher peak (Kipchoge over Bolt).
	peakBalance: 0.85,
	eraCorrection: 1,
	fieldDepth: 0
};

/** Era-correction ramp: careers centred before FROM get the full correction, after TO none. */
export const ERA_RAMP = { from: 1960, to: 1990 };
