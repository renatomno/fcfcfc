import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "next-themes";
import { beforeEach, vi } from "vitest";

import { CreateTaskSheet } from "@/components/create-task-sheet";
import { DashboardClient } from "@/components/dashboard-client";
import { FocusMode } from "@/components/focus-mode";
import { HomePageClient } from "@/components/home-page-client";
import { NotesPageClient } from "@/components/notes-page-client";
import { SubtaskList } from "@/components/subtask-list";
import { TaskCard } from "@/components/task-card";
import { FocusTasksProvider, useFocusTasks } from "@/lib/focus-tasks-store";
import { getSeedState } from "@/lib/storage";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

function renderWithProviders(ui: React.ReactNode, initialState = getSeedState()) {
  return render(
    <ThemeProvider attribute="class">
      <FocusTasksProvider disablePersistence initialState={initialState}>
        {ui}
      </FocusTasksProvider>
    </ThemeProvider>,
  );
}

beforeEach(() => {
  pushMock.mockReset();
});

function TaskCreationHarness() {
  const { state, createTask } = useFocusTasks();

  return (
    <div>
      <CreateTaskSheet
        areas={state.areas}
        defaultAreaId={state.areas[0]!.id}
        onSubmit={createTask}
      />
      <ul>
        {state.tasks.map((task) => (
          <li key={task.id}>
            <span>{task.title}</span>
            <span>{state.areas.find((area) => area.id === task.areaId)?.name}</span>
            <ul>
              {task.subtasks.map((subtask) => (
                <li key={subtask.id}>{subtask.title}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SubtaskHarness() {
  const { state, addSubtask, toggleSubtask, updateSubtask, deleteSubtask, markTaskStatus } =
    useFocusTasks();
  const task = state.tasks[0]!;

  return (
    <div>
      <div data-testid="subtask-summary">
        {task.subtasks.filter((subtask) => subtask.completed).length}/{task.subtasks.length}
      </div>
      <SubtaskList
        task={task}
        onAdd={(title) => addSubtask(task.id, title)}
        onDelete={(subtaskId) => deleteSubtask(task.id, subtaskId)}
        onSuggestComplete={() => markTaskStatus(task.id, "completed")}
        onToggle={(subtaskId, completed) => toggleSubtask(task.id, subtaskId, completed)}
        onUpdate={(subtaskId, title) => updateSubtask(task.id, subtaskId, title)}
      />
    </div>
  );
}

function DashboardHarness() {
  const { state } = useFocusTasks();

  return (
    <div>
      <div data-testid="dashboard-task-count">{state.tasks.length}</div>
      <DashboardClient />
    </div>
  );
}

function HomeHarness() {
  const { state } = useFocusTasks();

  return (
    <div>
      <div data-testid="home-activity-count">{state.activities.length}</div>
      <HomePageClient />
    </div>
  );
}

function TaskCardHarness() {
  const { state, toggleSubtask } = useFocusTasks();
  const task = state.tasks[0]!;
  const area = state.areas.find((candidate) => candidate.id === task.areaId)!;

  return (
    <div>
      <div data-testid="task-count">{state.tasks.length}</div>
      <div data-testid="task-progress">
        {task.subtasks.filter((subtask) => subtask.completed).length}/{task.subtasks.length}
      </div>
      <TaskCard
        area={area}
        task={task}
        onOpenDetails={() => undefined}
        onStartFocus={() => undefined}
        onToggleSubtask={(subtaskId, completed) =>
          toggleSubtask(task.id, subtaskId, completed)
        }
      />
    </div>
  );
}

function PomodoroHarness() {
  const { state } = useFocusTasks();
  const task = state.tasks[0]!;

  return (
    <div>
      <div data-testid="pomodoro-count">{task.completedPomodoros}</div>
      <FocusMode taskId={task.id} initialSubtaskId={task.subtasks[1]?.id} />
    </div>
  );
}

function NotesHarness() {
  const { state } = useFocusTasks();

  return (
    <div>
      <div data-testid="notes-count">{state.notes.length}</div>
      <NotesPageClient />
    </div>
  );
}

describe("Focus Tasks UI", () => {
  it("creates a task through the create sheet with an area and initial subtasks", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TaskCreationHarness />);

    await user.click(screen.getByRole("button", { name: "Nova task" }));
    await user.type(screen.getByLabelText("Título"), "Fechar revisão");
    await user.type(screen.getByLabelText("Descrição"), "Fechar pendências do módulo.");
    await user.selectOptions(screen.getByLabelText("Área"), "Produto");
    await user.type(screen.getByLabelText("Pomodoros estimados"), "2");
    await user.type(screen.getByLabelText("Subtasks iniciais"), "Revisar fórmulas");
    await user.click(screen.getByRole("button", { name: /^Adicionar$/ }));
    await user.type(screen.getByLabelText("Subtasks iniciais"), "Refazer exercícios");
    await user.click(screen.getByRole("button", { name: /^Adicionar$/ }));
    await user.click(screen.getByRole("button", { name: "Adicionar task" }));

    expect(screen.getByText("Fechar revisão")).toBeInTheDocument();
    expect(screen.getAllByText("Produto").length).toBeGreaterThan(0);
    expect(screen.getByText("Revisar fórmulas")).toBeInTheDocument();
    expect(screen.getByText("Refazer exercícios")).toBeInTheDocument();
  });

  it("adds and completes subtasks through the subtask list", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SubtaskHarness />);

    await user.type(screen.getByPlaceholderText("Adicionar próximo passo"), "Revisar fórmulas");
    await user.click(screen.getByRole("button", { name: /Adicionar/ }));

    expect(screen.getByText("Revisar fórmulas")).toBeInTheDocument();

    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[checkboxes.length - 1]!);

    expect(screen.getByTestId("subtask-summary")).toHaveTextContent("2/4");
  });

  it("shows the area badge inside the task card preview and allows completing one subtask", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TaskCardHarness />);

    expect(screen.getByText("Estudo")).toBeInTheDocument();
    expect(screen.getByText("Fazer resumo")).toBeInTheDocument();
    expect(screen.getByText("Resolver questões")).toBeInTheDocument();
    expect(screen.queryByText("Ler capítulo 2")).not.toBeInTheDocument();
    expect(screen.queryByText(/1 de 3 concluídas/i)).not.toBeInTheDocument();
    expect(screen.queryByText("1/3 subtasks")).not.toBeInTheDocument();
    expect(screen.queryAllByText("1/4 pomodoros")).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: /Resolver questões/i }));
    expect(screen.getByTestId("task-progress")).toHaveTextContent("2/3");
  });

  it("filters open and completed tasks by area from the sidebar", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DashboardHarness />);

    await user.click(screen.getByRole("button", { name: /^Produto/ }));

    expect(screen.getByText("Criar wireframe do app")).toBeInTheDocument();
    expect(screen.queryByText("Estudar Economia")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Conclu/i }));
    expect(screen.getByText(/Nada conclu/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Geral/ }));
    expect(screen.getByText(/Planejar revis/i)).toBeInTheDocument();
  });

  it("creates an area from the sidebar and uses it as a filter", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DashboardHarness />);

    await user.click(screen.getByLabelText("Criar área"));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Nome da área"), "Leitura");
    await user.click(within(dialog).getByRole("button", { name: "Criar área" }));

    expect(screen.getByRole("button", { name: /^Leitura/ })).toBeInTheDocument();
  });

  it("deletes a custom area directly from the sidebar", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DashboardHarness />);

    await user.click(screen.getByLabelText("Criar área"));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Nome da área"), "Leitura");
    await user.click(within(dialog).getByRole("button", { name: "Criar área" }));

    expect(screen.getByRole("button", { name: /^Leitura/ })).toBeInTheDocument();

    await user.click(screen.getByLabelText("Excluir área Leitura"));
    await user.click(
      within(screen.getByRole("alertdialog")).getByRole("button", {
        name: "Excluir área",
      }),
    );

    expect(screen.queryByRole("button", { name: /^Leitura/ })).not.toBeInTheDocument();
  });

  it("allows deleting the Geral area from the sidebar", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DashboardHarness />);

    await user.click(screen.getByLabelText("Excluir área Geral"));
    await user.click(
      within(screen.getByRole("alertdialog")).getByRole("button", {
        name: "Excluir área",
      }),
    );

    expect(screen.queryByRole("button", { name: /^Geral/ })).not.toBeInTheDocument();
  });

  it("shows a lightweight summary and recent activity when events exist", () => {
    const seeded = getSeedState();
    seeded.activities = [
      {
        id: "activity-1",
        type: "pomodoro_completed",
        taskId: seeded.tasks[0]!.id,
        taskTitle: seeded.tasks[0]!.title,
        createdAt: new Date().toISOString(),
      },
      {
        id: "activity-2",
        type: "subtask_completed",
        taskId: seeded.tasks[0]!.id,
        subtaskId: seeded.tasks[0]!.subtasks[1]!.id,
        subtaskTitle: seeded.tasks[0]!.subtasks[1]!.title,
        createdAt: new Date().toISOString(),
      },
      {
        id: "activity-3",
        type: "task_completed",
        taskId: seeded.tasks[2]!.id,
        taskTitle: seeded.tasks[2]!.title,
        createdAt: new Date().toISOString(),
      },
    ];

    renderWithProviders(<HomeHarness />, seeded);

    expect(screen.getByText("Resumo")).toBeInTheDocument();
    expect(screen.getByText("Atividade recente")).toBeInTheDocument();
    expect(screen.getAllByText("1 pomodoro").length).toBeGreaterThan(0);
    expect(screen.getAllByText("2 tasks avançadas").length).toBeGreaterThan(0);
    expect(screen.getAllByText("1 task concluída").length).toBeGreaterThan(0);
    expect(
      screen.getByText(`Pomodoro concluído em ${seeded.tasks[0]!.title}`),
    ).toBeInTheDocument();
    expect(screen.getByText(seeded.tasks[0]!.subtasks[1]!.title)).toBeInTheDocument();
    expect(screen.getByText(seeded.tasks[0]!.title)).toBeInTheDocument();
  });

  it("concludes a pomodoro and increments the task counter", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PomodoroHarness />);

    await user.click(screen.getByRole("button", { name: "Concluir subtask atual" }));
    await user.click(screen.getByRole("button", { name: "Concluir sessão" }));
    expect(screen.queryByLabelText("O que você avançou?")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Voltar às tasks" }));

    expect(screen.getByTestId("pomodoro-count")).toHaveTextContent("2");
    expect(pushMock).toHaveBeenCalledWith("/tasks");
  });

  it("deletes a task from the expanded modal with confirmation", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DashboardHarness />);

    await user.click(screen.getAllByRole("button", { name: "Abrir" })[0]!);
    await user.click(screen.getByRole("button", { name: "Excluir task" }));
    await user.click(
      within(screen.getByRole("alertdialog")).getByRole("button", {
        name: "Excluir task",
      }),
    );

    expect(screen.getByTestId("dashboard-task-count")).toHaveTextContent("2");
  });

  it("creates and deletes a note through the caderno page", async () => {
    const user = userEvent.setup();
    renderWithProviders(<NotesHarness />);

    await user.click(screen.getByRole("button", { name: "Nova nota" }));
    await user.type(screen.getByLabelText("Título"), "Mercado");
    await user.type(screen.getByLabelText("Conteúdo"), "Café, frutas e aveia");
    await user.click(screen.getByRole("button", { name: "Criar nota" }));

    expect(screen.getByText("Mercado")).toBeInTheDocument();
    expect(screen.getByTestId("notes-count")).toHaveTextContent("1");

    await user.click(screen.getByRole("button", { name: "Excluir" }));
    await user.click(
      within(screen.getByRole("alertdialog")).getByRole("button", {
        name: "Excluir nota",
      }),
    );

    expect(screen.getByTestId("notes-count")).toHaveTextContent("0");
  });
});
