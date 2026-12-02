import { lamp } from '../state/lamp'
import { coffee } from '../state/coffee'
import { music } from '../state/music'

// Actions directes sur le bureau (interactions de type 'action').
export const ACTIONS = {
  lamp: () => lamp.toggle(),
  coffee: () => coffee.act(),
  hp: () => music.toggle(),
}
