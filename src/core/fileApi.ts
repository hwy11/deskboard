import { invoke } from '@tauri-apps/api/core';

import exampleBoardYaml from '../../deskboard.example.yaml?raw';
import { parseBoardYaml } from './config';
import type { LayoutState } from './layoutState';
import { emptyLayoutState } from './layoutState';
import type { BoardConfig } from './types';

interface FilePayload {
  content: string;
}

async function readBoardFile(name: string): Promise<string> {
  const payload = await invoke<FilePayload>('read_board_file', { name });
  return payload.content;
}

export async function loadBoardConfig(): Promise<BoardConfig> {
  try {
    return parseBoardYaml(await readBoardFile('deskboard.yaml'));
  } catch (error) {
    if (import.meta.env.DEV) {
      return parseBoardYaml(exampleBoardYaml);
    }
    throw error;
  }
}

export async function loadLayoutState(): Promise<LayoutState> {
  try {
    return JSON.parse(await readBoardFile('layout-state.json')) as LayoutState;
  } catch {
    return emptyLayoutState();
  }
}

export async function saveLayoutState(state: LayoutState): Promise<void> {
  await invoke('write_board_file', {
    name: 'layout-state.json',
    content: JSON.stringify(state, null, 2),
  });
}
