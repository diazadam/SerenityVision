
export enum PoolShape {
  Rectangle = 'Rectangular Modern',
  Kidney = 'Classic Kidney',
  Freeform = 'Lagoon Freeform',
  Infinity = 'Infinity Edge',
  Lap = 'Lap Pool',
  Plunge = 'Small Plunge Pool'
}

export enum LandscapeStyle {
  Modern = 'Modern Minimalist',
  Tropical = 'Lush Tropical',
  Mediterranean = 'Mediterranean/Tuscan',
  Desert = 'Desert Xeriscape',
  EnglishGarden = 'English Garden',
  Resort = 'Luxury Resort'
}

export enum WaterFeature {
  Waterfall = 'Rock Waterfall',
  Slide = 'Water Slide',
  Fountains = 'Deck Jets/Fountains',
  HotTub = 'Integrated Hot Tub',
  Grotto = 'Cave/Grotto'
}

export enum HardscapeFeature {
  FirePit = 'Fire Pit',
  OutdoorKitchen = 'Outdoor Kitchen',
  Cabana = 'Cabana/Pergola',
  RetainingWall = 'Retaining Walls'
}

export enum PoolFinish {
  BlueSurf = 'Blue Surf (Light)',
  Midnight = 'Midnight (Dark)',
  Teal = 'Caribbean Teal',
  Sand = 'Sandstone (Natural)',
  Grey = 'French Grey'
}

export enum DeckMaterial {
  Concrete = 'Stamped Concrete',
  Pavers = 'Stone Pavers',
  Travertine = 'Travertine Tile',
  Wood = 'Ipe Wood Decking'
}

export enum DeckColor {
  Gray = 'Slate Gray',
  Beige = 'Sand/Beige',
  Red = 'Terracotta',
  White = 'Cool White'
}

export enum LightingColor {
  Blue = 'Cool Blue',
  White = 'Warm White',
  Gold = 'Sunset Gold',
  Purple = 'Party Purple',
  Multi = 'Color Changing'
}

export enum TimeOfDay {
  Day = 'Sunny Day',
  Sunset = 'Golden Hour',
  Night = 'Luxury Night'
}

export interface DesignOptions {
  shape: PoolShape;
  style: LandscapeStyle;
  waterFeatures: WaterFeature[];
  hardscape: HardscapeFeature[];
  // New Visual Options
  poolFinish: PoolFinish;
  deckMaterial: DeckMaterial;
  deckColor: DeckColor;
  lightingColor: LightingColor;
  timeOfDay: TimeOfDay;
  notes: string;
}

export interface SlopeAnalysis {
  hasSlope: boolean;
  description: string;
  recommendation: string;
  gradeDifficulty: 'Low' | 'Medium' | 'High';
  slopeDirection?: string; 
  wallLocation?: string;   
}

export interface ProjectSpecs {
  costEstimate: string;
  timeline: string;
  constructionNotes: string[];
  difficultyRating: number; // 1-10
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  city: string;
  state: string;
  picture?: string;
}

export interface LeadDiscoveryData {
  timeline?: string;
  budgetRange?: string;
  motivation?: string;
}

export interface LeadData extends UserProfile, LeadDiscoveryData {
  zipCode?: string; 
}

export interface AppState {
  step: 'auth' | 'upload' | 'analyze' | 'design' | 'generating' | 'result';
  user: UserProfile | null;
  originalImage: string | null; 
  analysis: SlopeAnalysis | null;
  options: DesignOptions;
  generatedImage: string | null;
  projectSpecs: ProjectSpecs | null;
  videoUrl: string | null;
  error: string | null;
}
