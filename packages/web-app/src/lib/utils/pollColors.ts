// Professional color palette for poll options - user's preferred colors
export const PROFESSIONAL_COLORS = [
  { name: 'Red', value: '#ef4444' },           // Bright Red - Energetic, attention-grabbing
  { name: 'Navy Blue', value: '#1e3a8a' },     // Navy Blue - Professional, trustworthy
  { name: 'Charcoal', value: '#374151' },      // Charcoal - Sophisticated, neutral
  { name: 'Indigo', value: '#4f46e5' },        // Indigo - Deep, mysterious
  { name: 'Purple', value: '#7c3aed' },        // Purple - Creative, premium
  { name: 'Pink', value: '#ec4899' },          // Pink - Energetic, playful
  { name: 'Lime Green', value: '#84cc16' },    // Lime Green - Fresh, innovative
  { name: 'White', value: '#ffffff' },         // White - Clean, pure
  { name: 'Cyan', value: '#06b6d4' },          // Cyan - Tech-savvy, modern
  { name: 'Yellow', value: '#eab308' },        // Yellow - Bright, optimistic
] as const;

export const pollColors = PROFESSIONAL_COLORS.map(color => color.value);

export type PollColor = typeof pollColors[number];

export const getRandomColor = (): PollColor => {
  return pollColors[Math.floor(Math.random() * pollColors.length)];
};

export const getColorByIndex = (index: number): PollColor => {
  return pollColors[index % pollColors.length];
};

export const getColorName = (colorValue: string): string => {
  const color = PROFESSIONAL_COLORS.find(c => c.value === colorValue);
  return color?.name || 'Unknown';
};

// Helper function to get color by name
export const getColorByName = (name: string): string => {
  const color = PROFESSIONAL_COLORS.find(c => c.name.toLowerCase() === name.toLowerCase());
  return color ? color.value : '#3b82f6'; // Default to Bright Blue
};

// Helper function to get available colors for a poll (excluding already used colors)
export const getAvailableColors = (usedColors: string[]): Array<{ name: string; value: string }> => {
  return PROFESSIONAL_COLORS.filter(color => !usedColors.includes(color.value));
};

// Helper function to get a random professional color
export const getRandomProfessionalColor = (): string => {
  const randomIndex = Math.floor(Math.random() * PROFESSIONAL_COLORS.length);
  return PROFESSIONAL_COLORS[randomIndex].value;
};

export function getNextAvailableColor(usedColors: PollColor[]): PollColor {
  const availableColors = pollColors.filter(color => !usedColors.includes(color));
  if (availableColors.length === 0) {
    throw new Error('No more colors available for poll options');
  }
  return availableColors[0];
}

export const getColorNameByValue = (value: string): string => {
  const color = PROFESSIONAL_COLORS.find(c => c.value === value);
  return color ? color.name : 'Blue';
};

// Helper function to get translated color name
export const getTranslatedColorName = (value: string, t: (key: string) => string): string => {
  // Map color values to translation keys
  const colorValueMap: Record<string, string> = {
    '#ef4444': 'colors.red',        // Red
    '#1e3a8a': 'colors.navyBlue',   // Navy Blue
    '#374151': 'colors.charcoal',   // Charcoal
    '#4f46e5': 'colors.indigo',     // Indigo
    '#7c3aed': 'colors.purple',     // Purple
    '#ec4899': 'colors.pink',       // Pink
    '#84cc16': 'colors.limeGreen',  // Lime Green
    '#ffffff': 'colors.white',      // White
    '#06b6d4': 'colors.cyan',       // Cyan
    '#eab308': 'colors.yellow',     // Yellow
    '#3b82f6': 'colors.blue',       // Blue
    '#22c55e': 'colors.green',      // Green
    '#f97316': 'colors.orange',     // Orange
    '#14b8a6': 'colors.teal'        // Teal
  };
  
  const translationKey = colorValueMap[value];
  return translationKey ? t(translationKey) : 'Blue';
};
