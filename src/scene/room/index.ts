import type * as THREE from 'three';

import type { Collider } from '../../physics/colliders';
import { createBuilder } from '../primitives';
import { buildBed } from './bed';
import { buildBookshelf } from './bookshelf';
import { buildDesk } from './desk';
import { buildLounge } from './lounge';
import { buildPlant } from './plant';
import { buildShell } from './shell';

export interface Room {
  group: THREE.Group;
  colliders: readonly Collider[];
}

export function buildRoom(): Room {
  const builder = createBuilder();
  buildShell(builder);
  buildBed(builder);
  buildDesk(builder);
  buildBookshelf(builder);
  buildLounge(builder);
  buildPlant(builder);
  return { group: builder.group, colliders: builder.colliders };
}
