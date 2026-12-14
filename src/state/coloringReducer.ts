import type { HistoryAction, RegionColorMap, ToolMode } from '../types';
import { DEFAULT_FILL_COLOR, DEFAULT_SELECTED_COLOR } from '../data/colors';

export const MAX_HISTORY_LENGTH = 100;

export interface ColoringEditorState {
  regionColors: RegionColorMap;
  selectedColor: string;
  toolMode: ToolMode;
  undoStack: HistoryAction[];
  redoStack: HistoryAction[];
  hasUnsavedChanges: boolean;
}

export type ColoringEditorAction =
  | {
      type: 'INIT_SESSION';
      regionIds: string[];
      initialColors?: RegionColorMap;
    }
  | {
      type: 'SELECT_COLOR';
      color: string;
    }
  | {
      type: 'SET_TOOL_MODE';
      mode: ToolMode;
    }
  | {
      type: 'TAP_REGION';
      regionId: string;
    }
  | {
      type: 'UNDO';
    }
  | {
      type: 'REDO';
    }
  | {
      type: 'CLEAR_ALL';
    }
  | {
      type: 'MARK_SAVED';
    };

export function createInitialRegionColors(
  regionIds: string[],
  existing?: RegionColorMap
): RegionColorMap {
  const result: RegionColorMap = {};
  for (const id of regionIds) {
    const existingColor = existing?.[id];
    result[id] =
      typeof existingColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(existingColor)
        ? existingColor
        : DEFAULT_FILL_COLOR;
  }
  return result;
}

export function createInitialEditorState(
  regionIds: string[] = [],
  initialColors?: RegionColorMap
): ColoringEditorState {
  return {
    regionColors: createInitialRegionColors(regionIds, initialColors),
    selectedColor: DEFAULT_SELECTED_COLOR,
    toolMode: 'paint',
    undoStack: [],
    redoStack: [],
    hasUnsavedChanges: false,
  };
}

function pushHistory(stack: HistoryAction[], action: HistoryAction): HistoryAction[] {
  const next = [...stack, action];
  if (next.length > MAX_HISTORY_LENGTH) {
    return next.slice(next.length - MAX_HISTORY_LENGTH);
  }
  return next;
}

export function coloringReducer(
  state: ColoringEditorState,
  action: ColoringEditorAction
): ColoringEditorState {
  switch (action.type) {
    case 'INIT_SESSION': {
      return {
        ...state,
        regionColors: createInitialRegionColors(action.regionIds, action.initialColors),
        undoStack: [],
        redoStack: [],
        hasUnsavedChanges: false,
      };
    }

    case 'SELECT_COLOR': {
      return {
        ...state,
        selectedColor: action.color,
        toolMode: 'paint',
      };
    }

    case 'SET_TOOL_MODE': {
      return {
        ...state,
        toolMode: action.mode,
      };
    }

    case 'TAP_REGION': {
      const previousColor = state.regionColors[action.regionId] ?? DEFAULT_FILL_COLOR;
      const nextColor =
        state.toolMode === 'eraser' ? DEFAULT_FILL_COLOR : state.selectedColor;

      if (previousColor.toUpperCase() === nextColor.toUpperCase()) {
        return state;
      }

      const historyEntry: HistoryAction = {
        type: 'region',
        regionId: action.regionId,
        previousColor,
        nextColor,
      };

      return {
        ...state,
        regionColors: {
          ...state.regionColors,
          [action.regionId]: nextColor,
        },
        undoStack: pushHistory(state.undoStack, historyEntry),
        redoStack: [],
        hasUnsavedChanges: true,
      };
    }

    case 'UNDO': {
      if (state.undoStack.length === 0) {
        return state;
      }

      const lastAction = state.undoStack[state.undoStack.length - 1];
      const nextUndo = state.undoStack.slice(0, -1);
      const nextRedo = [...state.redoStack, lastAction];

      if (lastAction.type === 'region') {
        return {
          ...state,
          regionColors: {
            ...state.regionColors,
            [lastAction.regionId]: lastAction.previousColor,
          },
          undoStack: nextUndo,
          redoStack: nextRedo,
          hasUnsavedChanges: true,
        };
      }

      return {
        ...state,
        regionColors: { ...lastAction.previousColors },
        undoStack: nextUndo,
        redoStack: nextRedo,
        hasUnsavedChanges: true,
      };
    }

    case 'REDO': {
      if (state.redoStack.length === 0) {
        return state;
      }

      const redoAction = state.redoStack[state.redoStack.length - 1];
      const nextRedo = state.redoStack.slice(0, -1);
      const nextUndo = pushHistory(state.undoStack, redoAction);

      if (redoAction.type === 'region') {
        return {
          ...state,
          regionColors: {
            ...state.regionColors,
            [redoAction.regionId]: redoAction.nextColor,
          },
          undoStack: nextUndo,
          redoStack: nextRedo,
          hasUnsavedChanges: true,
        };
      }

      const cleared: RegionColorMap = {};
      for (const key of Object.keys(state.regionColors)) {
        cleared[key] = DEFAULT_FILL_COLOR;
      }

      return {
        ...state,
        regionColors: cleared,
        undoStack: nextUndo,
        redoStack: nextRedo,
        hasUnsavedChanges: true,
      };
    }

    case 'CLEAR_ALL': {
      const hasAnyColoredRegion = Object.values(state.regionColors).some(
        (color) => color.toUpperCase() !== DEFAULT_FILL_COLOR
      );
      if (!hasAnyColoredRegion) {
        return state;
      }

      const cleared: RegionColorMap = {};
      for (const key of Object.keys(state.regionColors)) {
        cleared[key] = DEFAULT_FILL_COLOR;
      }

      const historyEntry: HistoryAction = {
        type: 'clear',
        previousColors: { ...state.regionColors },
      };

      return {
        ...state,
        regionColors: cleared,
        undoStack: pushHistory(state.undoStack, historyEntry),
        redoStack: [],
        hasUnsavedChanges: true,
      };
    }

    case 'MARK_SAVED': {
      return {
        ...state,
        hasUnsavedChanges: false,
      };
    }

    default:
      return state;
  }
}
