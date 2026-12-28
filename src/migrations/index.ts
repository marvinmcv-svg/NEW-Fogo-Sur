import * as migration_20261228_041400_initial from './20261228_041400_initial';

export const migrations = [
  {
    up: migration_20261228_041400_initial.up,
    down: migration_20261228_041400_initial.down,
    name: '20261228_041400_initial'
  },
];
