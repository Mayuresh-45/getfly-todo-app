import { useMemo, useState } from 'react';
import { Inbox, SearchX } from 'lucide-react';
import PageHeader, { NewTaskButton } from '../components/PageHeader.jsx';
import SearchField from '../components/SearchField.jsx';
import TaskFilters from '../components/TaskFilters.jsx';
import TaskList from '../components/TaskList.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Button from '../components/ui/Button.jsx';
import { ErrorState, LoadingState } from '../components/StateViews.jsx';
import { useTasks } from '../context/TasksContext.jsx';
import { filterTasks, sortTasks } from '../services/taskUtils.js';
import { DEFAULT_SORT } from '../services/constants.js';

export default function MyTasks() {
  const {
    tasks,
    loading,
    error,
    reload,
    toggleComplete,
    setTaskStatus,
    setTaskPriority,
    openEditTask,
    deleteTask,
  } = useTasks();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const visible = useMemo(
    () => sortTasks(filterTasks(tasks, { query, status, priority }), sort),
    [tasks, query, status, priority, sort]
  );

  const clearFilters = () => {
    setQuery('');
    setStatus('All');
    setPriority('All');
  };

  const confirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    await deleteTask(pendingDelete.id);
    setDeleting(false);
    setPendingDelete(null);
  };

  const showLoading = loading && tasks.length === 0;
  const showError = !loading && Boolean(error);

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="My Tasks"
        description={`Showing ${visible.length} of ${tasks.length} tasks`}
      >
        <NewTaskButton />
      </PageHeader>

      <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchField value={query} onChange={setQuery} />
        <TaskFilters
          status={status}
          onStatus={setStatus}
          priority={priority}
          onPriority={setPriority}
          sort={sort}
          onSort={setSort}
        />
      </div>

      {showLoading ? (
        <LoadingState />
      ) : showError ? (
        <ErrorState message={error} onRetry={reload} />
      ) : visible.length ? (
        <TaskList
          tasks={visible}
          onToggle={toggleComplete}
          editable
          onEdit={openEditTask}
          onDelete={setPendingDelete}
          onPriorityChange={setTaskPriority}
          onStatusChange={setTaskStatus}
        />
      ) : (
        <div className="rounded-lg border border-line bg-surface">
          {tasks.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No tasks yet"
              hint="Create your first task to get started."
              action={<NewTaskButton />}
            />
          ) : (
            <EmptyState
              icon={SearchX}
              title="No tasks match your filters"
              hint="Try a different search term, status, or priority."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this task?"
        description={
          pendingDelete
            ? `“${pendingDelete.title}” will be permanently deleted. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete task"
        busy={deleting}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
