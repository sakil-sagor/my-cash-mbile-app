import type { ComponentProps } from 'react';
import type { Feather } from '@expo/vector-icons';

export type CategoryIconName = ComponentProps<typeof Feather>['name'];

export const CATEGORY_ICON_OPTIONS: CategoryIconName[] = [
  'tag',
  'briefcase',
  'edit-3',
  'shopping-bag',
  'truck',
  'trending-up',
  'trending-down',
  'gift',
  'coffee',
  'home',
  'navigation',
  'shopping-cart',
  'smartphone',
  'file-text',
  'heart',
  'book',
  'film',
  'credit-card',
  'users',
  'user',
  'user-check',
  'dollar-sign',
  'more-horizontal',
];
