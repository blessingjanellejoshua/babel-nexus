export type CropType = 
  | 'tomato' 
  | 'pepper' 
  | 'leafy_greens' 
  | 'onion' 
  | 'irish_potato' 
  | 'cabbage' 
  | 'green_pepper' 
  | 'watermelon' 
  | 'green_peas' 
  | 'other';
export type StorageMethod = 'open_air' | 'sacks' | 'baskets' | 'shaded' | 'cold_storage' | 'none';
export type Market = 'jos' | 'kaduna' | 'abuja';

interface SpoilageInfo {
  daysRemaining: number;
  tips: string[];
}

export function calculateSpoilageRisk(
  crop: CropType,
  storage: StorageMethod,
  daysSinceHarvest: number
): SpoilageInfo {
  let baseShelfLife = 5; // Default

  switch (crop) {
    case 'tomato':
      baseShelfLife = 5;
      break;
    case 'pepper':
      baseShelfLife = 8;
      break;
    case 'leafy_greens':
      baseShelfLife = 2;
      break;
    case 'onion':
      baseShelfLife = 30;
      break;
    case 'irish_potato':
      baseShelfLife = 45;
      break;
    case 'cabbage':
      baseShelfLife = 14;
      break;
    case 'green_pepper':
      baseShelfLife = 8;
      break;
    case 'watermelon':
      baseShelfLife = 14;
      break;
    case 'green_peas':
      baseShelfLife = 4;
      break;
    default:
      baseShelfLife = 5;
  }

  // Storage multipliers
  let multiplier = 1.0;
  switch (storage) {
    case 'open_air': multiplier = 0.8; break;
    case 'sacks': multiplier = 0.6; break; // Poor airflow
    case 'baskets': multiplier = 1.0; break; // Better airflow
    case 'shaded': multiplier = 1.5; break;
    case 'cold_storage': multiplier = 3.0; break;
    case 'none': multiplier = 0.7; break;
  }

  const estimatedShelfLife = Math.round(baseShelfLife * multiplier);
  const daysRemaining = Math.max(0, estimatedShelfLife - daysSinceHarvest);

  const tipsMap: Record<CropType, string[]> = {
    tomato: [
      "Keep them in a single layer so they don't crush.",
      "Remove any soft or rotting ones quickly."
    ],
    pepper: [
      "Keep them in baskets for good air.",
      "Keep them dry so they don't rot."
    ],
    leafy_greens: [
      "Keep them loosely packed and upright.",
      "Keep them in a cool spot away from the wind."
    ],
    onion: [
      "Keep them in a dry place with plenty of air.",
      "Keep them away from potatoes."
    ],
    irish_potato: [
      "Keep them in a dark and dry place.",
      "Keep them away from onions."
    ],
    cabbage: [
      "Avoid bruising the outer leaves.",
      "Keep them in a cool place."
    ],
    green_pepper: [
      "Keep them dry to prevent mold.",
      "Do not stack them too deep."
    ],
    watermelon: [
      "Keep them out of the direct sun.",
      "Avoid dropping or bumping them."
    ],
    green_peas: [
      "Keep them in their pods if you can.",
      "Keep them in a very cool place."
    ],
    other: [
      "Keep them out of the direct sun.",
      "Remove any damaged items quickly."
    ]
  };

  return {
    daysRemaining,
    tips: tipsMap[crop] || tipsMap['other']
  };
}

export function getMarketRecommendation(daysRemaining: number, market: Market): { 
  recommended: boolean; 
  reason: string;
} {
  // Travel risks: Jos (0.5 day), Kaduna (1.5 days), Abuja (2.5 days) including selling time
  const travelBuffer: Record<Market, number> = {
    jos: 1,
    kaduna: 2,
    abuja: 4
  };

  const buffer = travelBuffer[market];

  if (daysRemaining >= buffer) {
    return {
      recommended: true,
      reason: "This market is a good choice for your produce."
    };
  } else {
    // Suggest closer market
    let alternative = "";
    if (market === 'abuja') {
      alternative = daysRemaining >= 2 ? "Kaduna" : "Jos";
    } else if (market === 'kaduna') {
      alternative = "Jos";
    }

    return {
      recommended: false,
      reason: alternative 
        ? `That trip is too long. It is better to go to ${alternative}.`
        : "This trip is too long. Try to sell it nearby today."
    };
}
}
