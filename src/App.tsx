import { useState } from 'react';
import { StoreProvider, useStore } from './state/store';
import { I18nProvider, useI18n } from './i18n/i18n';
import { KidTabs } from './components/KidTabs';
import { Board } from './components/Board';
import { SpacesSidebar } from './components/SpacesSidebar';
import { getEnabledSpaceIds, getVisibleTasks } from './state/boardSpaces';
import { getColumnRole } from './state/defaults';
import { SettingsMenu } from './components/settings/SettingsMenu';

function AppShell() {
  const { state, dispatch } = useStore();
  const { t } = useI18n();
  const [resetCount, setResetCount] = useState(0);
  const [spacesOpen, setSpacesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const activeKid = state.kids.find((k) => k.id === state.activeKidId) ?? state.kids[0];
  const activeBoard = state.boards.find((b) => b.id === activeKid?.boardId);

  const startColumn = activeBoard?.columns.find((column) => getColumnRole(column) === 'not-started');
  const canReset = Boolean(startColumn && activeBoard?.tasks.some((task) => task.columnId !== startColumn.id));

  function resetBoard() {
    if (!activeBoard || !canReset || !window.confirm(t('board.confirmReset'))) return;
    dispatch({ type: 'RESET_BOARD', boardId: activeBoard.id });
    setResetCount((count) => count + 1);
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1 className="app-title">{t('app.title')}</h1>
        <div className="header-actions">
          <button type="button" className="icon-button" disabled={!canReset}
            onClick={resetBoard} aria-label={t('board.reset')} title={t('board.reset')}>
            ↺
          </button>
          <button type="button" className="icon-button" disabled={!activeBoard}
            onClick={() => setSpacesOpen(true)} aria-expanded={spacesOpen} aria-label={t('spaces.onBoard')}>
            ▤
          </button>
          <button
            className="icon-button"
            onClick={() => setSettingsOpen(true)}
            aria-label={t('settings.open')}
          >
            ⚙️
          </button>
        </div>
      </header>

      <KidTabs
        kids={state.kids}
        activeKidId={activeKid?.id ?? null}
        onSelect={(kidId) => dispatch({ type: 'SET_ACTIVE_KID', kidId })}
        onAdd={() => setSettingsOpen(true)}
      />

      {activeBoard && (
        <Board
          key={`${activeBoard.id}:${resetCount}`}
          board={{ ...activeBoard, tasks: getVisibleTasks(activeBoard, state.spaces) }}
          onMoveTask={(taskId, columnId) =>
            dispatch({ type: 'MOVE_TASK', boardId: activeBoard.id, taskId, columnId })
          }
        />
      )}

      {spacesOpen && activeBoard && (
        <SpacesSidebar spaces={state.spaces} enabledIds={getEnabledSpaceIds(activeBoard, state.spaces)}
          boardName={activeKid?.name ?? activeBoard.name}
          onToggle={(spaceId, enabled) => dispatch({ type: 'SET_BOARD_SPACE', boardId: activeBoard.id, spaceId, enabled })}
          onClose={() => setSpacesOpen(false)} />
      )}
      {settingsOpen && <SettingsMenu onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}

function App() {
  return (
    <StoreProvider>
      <I18nProvider>
        <AppShell />
      </I18nProvider>
    </StoreProvider>
  );
}

export default App;
