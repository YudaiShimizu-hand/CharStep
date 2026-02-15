const CHARACTER_IMAGES: Record<string, any> = {
  'birds/01': require('@/assets/characters/birds/01.png'),
  'birds/02': require('@/assets/characters/birds/02.png'),
  'birds/03': require('@/assets/characters/birds/03.png'),
  'birds/04': require('@/assets/characters/birds/04.png'),
  'birds/05': require('@/assets/characters/birds/05.png'),
  'birds/06': require('@/assets/characters/birds/06.png'),
  'birds/07': require('@/assets/characters/birds/07.png'),
  'birds/08': require('@/assets/characters/birds/08.png'),
  'birds/09': require('@/assets/characters/birds/09.png'),
  'birds/10': require('@/assets/characters/birds/10.png'),
};

export const getCharacterImage = (imageUrl: string) =>
  CHARACTER_IMAGES[imageUrl] ?? null;
