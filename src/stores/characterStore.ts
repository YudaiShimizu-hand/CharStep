import { create } from 'zustand';
import { supabase } from '@/src/services/supabase';
import { Character, CharacterLevel, UserCharacter } from '@/src/types';
import { useAuthStore } from './authStore';

interface UserCharacterWithDetails extends UserCharacter {
  character: Character;
  currentLevelData: CharacterLevel;
  nextLevelData: CharacterLevel | null;
}

interface CharacterState {
  characters: Character[];
  characterLevels: CharacterLevel[];
  userCharacters: UserCharacterWithDetails[];
  mainCharacter: UserCharacterWithDetails | null;
  isLoading: boolean;
  error: string | null;
}

interface CharacterActions {
  fetchCharacters: () => Promise<void>;
  fetchUserCharacters: () => Promise<void>;
  addExpToCharacter: (userCharacterId: string, exp: number) => Promise<{ leveledUp: boolean; evolved: boolean }>;
  setMainCharacter: (userCharacterId: string) => Promise<void>;
  checkEvolutionAndAcquire: () => Promise<{ acquired: boolean; newCharacter: Character | null }>;
  clearError: () => void;
}

type CharacterStore = CharacterState & CharacterActions;

// Demo data for when Supabase is not configured
const DEMO_CHARACTERS: Character[] = [
  {
    id: 'demo-char-1',
    name: 'ひよこ',
    description: '小さくてかわいいひよこ。努力次第で立派なニワトリに成長します。',
    rarity: 1,
    element: null,
    is_initial: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-char-2',
    name: 'たまご',
    description: '何が生まれるかはお楽しみ。温めて育てよう。',
    rarity: 1,
    element: null,
    is_initial: true,
    created_at: new Date().toISOString(),
  },
];

const now = new Date().toISOString();
const DEMO_CHARACTER_LEVELS: CharacterLevel[] = [
  { id: 'level-1-1', character_id: 'demo-char-1', level: 1, required_exp: 0, image_url: '', is_evolved: false, created_at: now },
  { id: 'level-1-2', character_id: 'demo-char-1', level: 2, required_exp: 10, image_url: '', is_evolved: false, created_at: now },
  { id: 'level-1-3', character_id: 'demo-char-1', level: 3, required_exp: 25, image_url: '', is_evolved: false, created_at: now },
  { id: 'level-1-4', character_id: 'demo-char-1', level: 4, required_exp: 50, image_url: '', is_evolved: false, created_at: now },
  { id: 'level-1-5', character_id: 'demo-char-1', level: 5, required_exp: 100, image_url: '', is_evolved: false, created_at: now },
  { id: 'level-1-6', character_id: 'demo-char-1', level: 6, required_exp: 200, image_url: '', is_evolved: true, created_at: now },
  { id: 'level-1-7', character_id: 'demo-char-1', level: 7, required_exp: 350, image_url: '', is_evolved: true, created_at: now },
  { id: 'level-1-8', character_id: 'demo-char-1', level: 8, required_exp: 550, image_url: '', is_evolved: true, created_at: now },
  { id: 'level-1-9', character_id: 'demo-char-1', level: 9, required_exp: 800, image_url: '', is_evolved: true, created_at: now },
  { id: 'level-1-10', character_id: 'demo-char-1', level: 10, required_exp: 1100, image_url: '', is_evolved: true, created_at: now },
  { id: 'level-2-1', character_id: 'demo-char-2', level: 1, required_exp: 0, image_url: '', is_evolved: false, created_at: now },
  { id: 'level-2-2', character_id: 'demo-char-2', level: 2, required_exp: 10, image_url: '', is_evolved: false, created_at: now },
  { id: 'level-2-3', character_id: 'demo-char-2', level: 3, required_exp: 25, image_url: '', is_evolved: false, created_at: now },
  { id: 'level-2-4', character_id: 'demo-char-2', level: 4, required_exp: 50, image_url: '', is_evolved: false, created_at: now },
  { id: 'level-2-5', character_id: 'demo-char-2', level: 5, required_exp: 100, image_url: '', is_evolved: false, created_at: now },
  { id: 'level-2-6', character_id: 'demo-char-2', level: 6, required_exp: 200, image_url: '', is_evolved: true, created_at: now },
  { id: 'level-2-7', character_id: 'demo-char-2', level: 7, required_exp: 350, image_url: '', is_evolved: true, created_at: now },
  { id: 'level-2-8', character_id: 'demo-char-2', level: 8, required_exp: 550, image_url: '', is_evolved: true, created_at: now },
  { id: 'level-2-9', character_id: 'demo-char-2', level: 9, required_exp: 800, image_url: '', is_evolved: true, created_at: now },
  { id: 'level-2-10', character_id: 'demo-char-2', level: 10, required_exp: 1100, image_url: '', is_evolved: true, created_at: now },
];

const createDemoUserCharacter = (): UserCharacterWithDetails => {
  const character = DEMO_CHARACTERS[0];
  const currentLevelData = DEMO_CHARACTER_LEVELS.find(l => l.character_id === character.id && l.level === 3)!;
  const nextLevelData = DEMO_CHARACTER_LEVELS.find(l => l.character_id === character.id && l.level === 4)!;

  return {
    id: 'demo-user-char-1',
    user_id: 'demo-user-id',
    character_id: character.id,
    current_level: 3,
    current_exp: 30,
    is_main: true,
    is_evolved: false,
    evolved_at: null,
    obtained_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    character,
    currentLevelData,
    nextLevelData,
  };
};

let demoUserCharacter = createDemoUserCharacter();

export const useCharacterStore = create<CharacterStore>((set, get) => ({
  characters: [],
  characterLevels: [],
  userCharacters: [],
  mainCharacter: null,
  isLoading: false,
  error: null,

  fetchCharacters: async () => {
    // Demo mode
    if (useAuthStore.getState().isDemoMode) {
      set({
        characters: DEMO_CHARACTERS,
        characterLevels: DEMO_CHARACTER_LEVELS,
      });
      return;
    }

    try {
      set({ isLoading: true, error: null });

      const [charactersResult, levelsResult] = await Promise.all([
        supabase.from('characters').select('*').order('name'),
        supabase.from('character_levels').select('*').order('character_id').order('level'),
      ]);

      if (charactersResult.error) throw charactersResult.error;
      if (levelsResult.error) throw levelsResult.error;

      set({
        characters: (charactersResult.data as Character[] | null) ?? [],
        characterLevels: (levelsResult.data as CharacterLevel[] | null) ?? [],
      });
    } catch (error) {
      set({ error: (error as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchUserCharacters: async () => {
    // Demo mode
    if (useAuthStore.getState().isDemoMode) {
      set({
        characters: DEMO_CHARACTERS,
        characterLevels: DEMO_CHARACTER_LEVELS,
        userCharacters: [demoUserCharacter],
        mainCharacter: demoUserCharacter,
      });
      return;
    }

    try {
      set({ isLoading: true, error: null });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { characters, characterLevels } = get();
      if (characters.length === 0 || characterLevels.length === 0) {
        await get().fetchCharacters();
      }

      const { data: userChars, error } = await supabase
        .from('user_characters')
        .select('*')
        .eq('user_id', user.id)
        .order('is_main', { ascending: false })
        .order('obtained_at', { ascending: false });

      if (error) throw error;

      const currentCharacters = get().characters;
      const currentLevels = get().characterLevels;

      const userCharactersWithDetails: UserCharacterWithDetails[] = ((userChars as UserCharacter[] | null) ?? []).map(uc => {
        const character = currentCharacters.find(c => c.id === uc.character_id)!;
        const levelData = currentLevels.filter(l => l.character_id === uc.character_id);
        const currentLevelData = levelData.find(l => l.level === uc.current_level)!;
        const nextLevelData = levelData.find(l => l.level === uc.current_level + 1) || null;

        return {
          ...uc,
          character,
          currentLevelData,
          nextLevelData,
        };
      });

      const mainChar = userCharactersWithDetails.find(c => c.is_main) || null;

      set({
        userCharacters: userCharactersWithDetails,
        mainCharacter: mainChar,
      });
    } catch (error) {
      set({ error: (error as Error).message });
    } finally {
      set({ isLoading: false });
    }
  },

  addExpToCharacter: async (userCharacterId: string, exp: number) => {
    // Demo mode
    if (useAuthStore.getState().isDemoMode) {
      let newExp = demoUserCharacter.current_exp + exp;
      let newLevel = demoUserCharacter.current_level;
      let leveledUp = false;
      let evolved = false;

      const charLevels = DEMO_CHARACTER_LEVELS
        .filter(l => l.character_id === demoUserCharacter.character_id)
        .sort((a, b) => a.level - b.level);

      while (newLevel < 10) {
        const nextLevel = charLevels.find(l => l.level === newLevel + 1);
        if (!nextLevel) break;

        if (newExp >= nextLevel.required_exp) {
          newLevel++;
          leveledUp = true;

          if (newLevel >= 6 && !demoUserCharacter.is_evolved) {
            evolved = true;
          }
        } else {
          break;
        }
      }

      const currentLevelData = charLevels.find(l => l.level === newLevel)!;
      const nextLevelData = charLevels.find(l => l.level === newLevel + 1) || null;

      demoUserCharacter = {
        ...demoUserCharacter,
        current_exp: newExp,
        current_level: newLevel,
        is_evolved: evolved ? true : demoUserCharacter.is_evolved,
        evolved_at: evolved ? new Date().toISOString() : demoUserCharacter.evolved_at,
        currentLevelData,
        nextLevelData,
      };

      set({
        userCharacters: [demoUserCharacter],
        mainCharacter: demoUserCharacter,
      });

      return { leveledUp, evolved };
    }

    try {
      set({ isLoading: true, error: null });

      const { userCharacters, characterLevels } = get();
      const userChar = userCharacters.find(c => c.id === userCharacterId);
      if (!userChar) throw new Error('Character not found');

      let newExp = userChar.current_exp + exp;
      let newLevel = userChar.current_level;
      let leveledUp = false;
      let evolved = false;

      const charLevels = characterLevels
        .filter(l => l.character_id === userChar.character_id)
        .sort((a, b) => a.level - b.level);

      while (newLevel < 10) {
        const nextLevel = charLevels.find(l => l.level === newLevel + 1);
        if (!nextLevel) break;

        if (newExp >= nextLevel.required_exp) {
          newLevel++;
          leveledUp = true;

          if (newLevel >= 6 && !userChar.is_evolved) {
            evolved = true;
          }
        } else {
          break;
        }
      }

      const updateData: Record<string, unknown> = {
        current_exp: newExp,
        current_level: newLevel,
      };

      if (evolved) {
        updateData.is_evolved = true;
        updateData.evolved_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('user_characters')
        .update(updateData as any)
        .eq('id', userCharacterId);

      if (error) throw error;

      await get().fetchUserCharacters();

      return { leveledUp, evolved };
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  setMainCharacter: async (userCharacterId: string) => {
    // Demo mode - only one character in demo, so nothing to do
    if (useAuthStore.getState().isDemoMode) {
      return;
    }

    try {
      set({ isLoading: true, error: null });

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      await supabase
        .from('user_characters')
        .update({ is_main: false } as any)
        .eq('user_id', user.id);

      const { error } = await supabase
        .from('user_characters')
        .update({ is_main: true } as any)
        .eq('id', userCharacterId);

      if (error) throw error;

      await get().fetchUserCharacters();
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  checkEvolutionAndAcquire: async () => {
    const { mainCharacter, characters, userCharacters } = get();

    // 進化条件: メインキャラがレベル10に到達している
    if (!mainCharacter || mainCharacter.current_level < 10) {
      return { acquired: false, newCharacter: null };
    }

    // 未所持のキャラクターを探す
    const ownedCharacterIds = new Set(userCharacters.map(uc => uc.character_id));
    const unownedCharacters = characters.filter(c => !ownedCharacterIds.has(c.id));

    if (unownedCharacters.length === 0) {
      return { acquired: false, newCharacter: null };
    }

    // ランダムに1体獲得
    const newChar = unownedCharacters[Math.floor(Math.random() * unownedCharacters.length)];

    // Demo mode
    if (useAuthStore.getState().isDemoMode) {
      const charLevels = DEMO_CHARACTER_LEVELS.filter(l => l.character_id === newChar.id);
      const level1Data = charLevels.find(l => l.level === 1);
      const level2Data = charLevels.find(l => l.level === 2) || null;

      if (!level1Data) return { acquired: false, newCharacter: null };

      const newUserChar: UserCharacterWithDetails = {
        id: `demo-user-char-${Date.now()}`,
        user_id: 'demo-user-id',
        character_id: newChar.id,
        current_level: 1,
        current_exp: 0,
        is_main: false,
        is_evolved: false,
        evolved_at: null,
        obtained_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        character: newChar,
        currentLevelData: level1Data,
        nextLevelData: level2Data,
      };

      set({
        userCharacters: [...get().userCharacters, newUserChar],
      });

      return { acquired: true, newCharacter: newChar };
    }

    // Supabase mode
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('user_characters')
        .insert({
          user_id: user.id,
          character_id: newChar.id,
          is_main: false,
        } as any);

      if (error) throw error;

      await get().fetchUserCharacters();

      return { acquired: true, newCharacter: newChar };
    } catch (error) {
      set({ error: (error as Error).message });
      return { acquired: false, newCharacter: null };
    }
  },

  clearError: () => set({ error: null }),
}));
