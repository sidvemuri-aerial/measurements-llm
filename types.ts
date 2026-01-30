
export interface RoofAreaAttributes {
  total_roof_area_sqft: number;
  predominant_pitch: string;
  squares: number;
  stories: number;
  roof_type: string;
  complexity: string;
  waste_percent: string;
  waste_estimate_sqft: number;
}

export interface RoofMeasurements {
  hips: number;
  total_rakes: number;
  ridges: number;
  total_eaves: number;
  total_hips_ridges: number;
  total_valleys_walls: number;
  ridge_vent: "Yes" | "No";
  all_black_shingles: "Yes" | "No";
}

export interface FlashingAndComponents {
  pipe_jacks_count: number;
  mushroom_vents_count: number;
  pipe_jacks_6_inch_count: number;
  turtle_vents_count: number;
  pipe_jacks_split_count: number;
  chimney: string;
}

export interface GuttersAndScreens {
  gutters_present: "Yes" | "No";
  gutter_length_ft: number;
  damage_assessment_completed: "Yes" | "No";
  downspouts_quantity: number;
}

export interface RoofEstimationResult {
  roof_area_attributes: RoofAreaAttributes;
  roof_measurements_ft: RoofMeasurements;
  flashing_and_components: FlashingAndComponents;
  gutters_and_screens: GuttersAndScreens;
  detailed_topology_description: string;
}

export interface EstimationState {
  isLoading: boolean;
  error: string | null;
  result: RoofEstimationResult | null;
}
