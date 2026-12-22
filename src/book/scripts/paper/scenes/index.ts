import type { SceneDef } from "../book";
import { chess } from "./chess";
import { city } from "./city";
import { about, ai, contact, missing, now, play, resume } from "./pages";
import { robot } from "./robot";
import { character, clipboard, discord, nyx, remover, rl, sift, synk, website, weilspa } from "./works";
const scenes: Record<string, SceneDef> = {
  city, robot, chess, about, now, ai, contact, resume, missing, play,
  discord, sift, rl, website, "synk-atelier": synk, weilspa, clipboard, "element-remover": remover, character, nyx,
};
export const hasScene = (name: string) => name in scenes;
export const sceneFor = (name: string): SceneDef => scenes[name] ?? city;
