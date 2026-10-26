import { iconMap as lucideMap } from './lucide';
import { iconMap as phosphorMap } from './phosphor';
import { iconMap as tablerMap } from './tabler';
import { iconMap as remixMap } from './remix';

export { lucideMap, phosphorMap, tablerMap, remixMap };

export type IconLibrary = 'lucide' | 'phosphor' | 'tabler' | 'remix';

export const iconMaps: Record<IconLibrary, Record<string, { name: string; package: string }>> = {
  lucide: lucideMap,
  phosphor: phosphorMap,
  tabler: tablerMap,
  remix: remixMap,
};
