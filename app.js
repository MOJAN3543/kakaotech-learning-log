const todoForm = document.querySelector("#todoForm");
const todoInput = document.querySelector("#todoInput");
const todoList = document.querySelector("#todoList");
const message = document.querySelector("#message");
const todoCount = document.querySelector("#todoCount");
const filterTabs = document.querySelectorAll(".filter-tab");
const previousDateButton = document.querySelector("#previousDateButton");
const nextDateButton = document.querySelector("#nextDateButton");
const selectedDateLabel = document.querySelector("#selectedDateLabel");
const weekDateList = document.querySelector("#weekDateList");
const screenSlash = document.querySelector("#screenSlash");
const todoStorageKey = "phantom-todo-list";

let editingTodoId = null;
let currentFilter = "all";
let selectedDate = createTodayDate();
let todos = loadTodosFromLocalStorage();
let screenSlashTimer = null;

const koreanDateFormatter = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "long",
});
const koreanWeekdayFormatter = new Intl.DateTimeFormat("ko-KR", {
  weekday: "short",
});

// 현재 시간을 기반으로 간단한 고유 ID를 만들어 각 Todo를 구분한다.
function createTodoId() {
  return `todo-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

// 화면 전환이 일어날 때 Persona 5풍 슬래시 컷 애니메이션을 재생한다.
function playScreenSlash() {
  if (!screenSlash) {
    return;
  }

  screenSlash.classList.remove("is-active");
  void screenSlash.offsetWidth;
  screenSlash.classList.add("is-active");

  window.clearTimeout(screenSlashTimer);
  screenSlashTimer = window.setTimeout(() => {
    screenSlash.classList.remove("is-active");
  }, 560);
}

// Todo 배열을 JSON 문자열로 바꿔 로컬스토리지에 저장한다.
function saveTodosToLocalStorage() {
  localStorage.setItem(todoStorageKey, JSON.stringify(todos));
}

// 로컬스토리지에 저장된 JSON 문자열을 Todo 배열로 복원한다.
function loadTodosFromLocalStorage() {
  const savedTodos = localStorage.getItem(todoStorageKey);

  if (!savedTodos) {
    return [];
  }

  try {
    const parsedTodos = JSON.parse(savedTodos);
    return Array.isArray(parsedTodos) ? parsedTodos : [];
  } catch (error) {
    return [];
  }
}

// 오늘 날짜에서 시간 정보를 제거해 일간 뷰의 기준 날짜로 사용한다.
function createTodayDate() {
  const today = new Date();
  return new Date(today.getFullYear(), today.getMonth(), today.getDate());
}

// Date 객체를 Todo에 저장하기 좋은 YYYY-MM-DD 형식의 문자열로 바꾼다.
function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// YYYY-MM-DD 문자열을 로컬 Date 객체로 복원한다.
function createDateFromDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// 선택된 날짜가 포함된 주의 월요일을 구한다.
function getMondayOfWeek(date) {
  const dayOfWeek = date.getDay();
  const distanceFromMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + distanceFromMonday
  );
}

// 월요일부터 일요일까지 7개의 Date 객체를 만든다.
function getDatesInSelectedWeek() {
  const monday = getMondayOfWeek(selectedDate);

  return Array.from({ length: 7 }, (_, index) => {
    return new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + index
    );
  });
}

// 선택 날짜를 화면에 표시하고 time 태그의 datetime 값도 갱신한다.
function updateSelectedDateLabel() {
  selectedDateLabel.textContent = koreanDateFormatter.format(selectedDate);
  selectedDateLabel.dateTime = getDateKey(selectedDate);
}

// 사용자에게 보여줄 안내 메시지를 갱신한다.
function showMessage(text) {
  message.textContent = text;
}

// 입력값 앞뒤 공백을 제거해서 실제 Todo 내용으로 사용할 문자열을 만든다.
function getTrimmedInputValue() {
  return todoInput.value.trim();
}

// 전체 Todo 중 현재 선택된 날짜에 속한 Todo만 골라낸다.
function getTodosForSelectedDate() {
  const selectedDateKey = getDateKey(selectedDate);
  return todos.filter((todo) => todo.date === selectedDateKey);
}

// 특정 날짜에 저장된 Todo 개수를 계산한다.
function getTodoCountForDate(date) {
  const dateKey = getDateKey(date);
  return todos.filter((todo) => todo.date === dateKey).length;
}

// 현재 선택된 필터에 따라 화면에 표시할 Todo만 골라낸다.
function getFilteredTodos() {
  const todosForSelectedDate = getTodosForSelectedDate();

  if (currentFilter === "active") {
    return todosForSelectedDate.filter((todo) => !todo.completed);
  }

  if (currentFilter === "completed") {
    return todosForSelectedDate.filter((todo) => todo.completed);
  }

  return todosForSelectedDate;
}

// 현재 필터에 맞는 빈 목록 안내 문구를 반환한다.
function getEmptyStateText() {
  const todosForSelectedDate = getTodosForSelectedDate();

  if (todosForSelectedDate.length === 0) {
    return "선택한 날짜에 Todo가 없어.";
  }

  if (currentFilter === "active") {
    return "선택한 날짜에 진행 중인 Todo가 없어.";
  }

  if (currentFilter === "completed") {
    return "선택한 날짜에 완료된 Todo가 없어.";
  }

  return "표시할 Todo가 없어.";
}

// Todo 개수를 현재 필터에 맞춰 화면 상단 카운터에 반영한다.
function updateTodoCount(filteredTodoCount) {
  todoCount.textContent = filteredTodoCount;
}

// 선택된 필터 탭을 시각적으로 표시하고 접근성 상태도 함께 갱신한다.
function updateFilterTabState() {
  filterTabs.forEach((tab) => {
    const isSelected = tab.dataset.filter === currentFilter;
    tab.classList.toggle("active", isSelected);
    tab.setAttribute("aria-pressed", String(isSelected));
  });
}

// 주간 날짜 버튼을 월요일부터 일요일까지 다시 그린다.
function renderWeekDateList() {
  const todayDateKey = getDateKey(createTodayDate());
  const selectedDateKey = getDateKey(selectedDate);

  weekDateList.innerHTML = "";

  getDatesInSelectedWeek().forEach((date) => {
    const dateKey = getDateKey(date);
    const weekButton = document.createElement("button");
    const isSelectedDate = dateKey === selectedDateKey;
    const isToday = dateKey === todayDateKey;

    weekButton.type = "button";
    weekButton.className = `week-date-button${isSelectedDate ? " selected" : ""}${
      isToday ? " today" : ""
    }`;
    weekButton.dataset.date = dateKey;
    weekButton.setAttribute("aria-pressed", String(isSelectedDate));
    weekButton.setAttribute(
      "aria-label",
      `${koreanDateFormatter.format(date)} Todo 보기`
    );

    const weekDay = document.createElement("span");
    weekDay.className = "week-day";
    weekDay.textContent = koreanWeekdayFormatter.format(date);

    const weekDate = document.createElement("time");
    weekDate.className = "week-date";
    weekDate.dateTime = dateKey;
    weekDate.textContent = date.getDate();

    const weekCount = document.createElement("span");
    weekCount.className = "week-count";
    weekCount.textContent = `${getTodoCountForDate(date)}개`;

    weekButton.append(weekDay, weekDate, weekCount);
    weekButton.addEventListener("click", handleWeekDateClick);
    weekDateList.appendChild(weekButton);
  });
}

// Todo 배열을 기준으로 목록 UI를 다시 그린다.
function renderTodoList() {
  const filteredTodos = getFilteredTodos();

  todoList.innerHTML = "";
  updateTodoCount(filteredTodos.length);
  updateSelectedDateLabel();
  renderWeekDateList();
  updateFilterTabState();

  if (filteredTodos.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-state";
    emptyItem.textContent = getEmptyStateText();
    todoList.appendChild(emptyItem);
    return;
  }

  filteredTodos.forEach((todo) => {
    const todoItem = document.createElement("li");
    const isEditing = todo.id === editingTodoId;
    todoItem.className = `todo-item${todo.completed ? " completed" : ""}${
      isEditing ? " editing" : ""
    }`;
    todoItem.dataset.todoId = todo.id;

    const actionGroup = document.createElement("div");
    actionGroup.className = "todo-actions";

    if (isEditing) {
      const editInput = createEditInput(todo.text);
      const saveButton = createActionButton("저장", "save", handleSaveTodo);
      const cancelButton = createActionButton(
        "취소",
        "cancel",
        handleCancelEditTodo
      );

      actionGroup.append(saveButton, cancelButton);
      todoItem.append(editInput, actionGroup);
      todoList.appendChild(todoItem);
      return;
    }

    const todoText = document.createElement("span");
    todoText.className = "todo-text";
    todoText.textContent = todo.text;

    const editButton = createActionButton("수정", "edit", handleStartEditTodo);
    const completeButton = createActionButton(
      todo.completed ? "취소" : "완료",
      "complete",
      handleToggleTodo
    );
    const deleteButton = createActionButton("삭제", "delete", handleDeleteTodo);

    actionGroup.append(editButton, completeButton, deleteButton);
    todoItem.append(todoText, actionGroup);
    todoList.appendChild(todoItem);
  });
}

// 수정 모드에서 사용할 입력창을 만들고 키보드 저장/취소 이벤트를 연결한다.
function createEditInput(todoText) {
  const input = document.createElement("input");
  input.className = "todo-edit-input";
  input.type = "text";
  input.value = todoText;
  input.setAttribute("aria-label", "Todo 수정");
  input.addEventListener("keydown", handleEditInputKeyDown);
  return input;
}

// 버튼마다 같은 형태의 이벤트 연결이 필요하므로 생성 로직을 함수로 묶는다.
function createActionButton(label, className, clickHandler) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `todo-action ${className}`;
  button.textContent = label;
  button.addEventListener("click", clickHandler);
  return button;
}

// 버튼이 속한 Todo 항목의 ID를 찾아 배열에서 사용할 수 있게 한다.
function getTodoIdFromButton(button) {
  return button.closest(".todo-item").dataset.todoId;
}

// 수정 모드의 입력창 값을 읽어 저장 전에 공백을 제거한다.
function getEditingInputValue(todoId) {
  const todoItem = todoList.querySelector(`[data-todo-id="${todoId}"]`);
  const editInput = todoItem.querySelector(".todo-edit-input");
  return editInput.value.trim();
}

// 수정 모드로 전환한 뒤 입력창에 바로 포커스를 이동한다.
function focusEditingInput(todoId) {
  const editInput = todoList.querySelector(
    `[data-todo-id="${todoId}"] .todo-edit-input`
  );

  if (!editInput) {
    return;
  }

  editInput.focus();
  editInput.select();
}

// 새 Todo를 배열에 추가하고 입력창을 초기화한다.
function addTodo(text) {
  todos.push({
    id: createTodoId(),
    text,
    completed: false,
    date: getDateKey(selectedDate),
  });

  editingTodoId = null;
  todoInput.value = "";
  showMessage("");
  saveTodosToLocalStorage();
  playScreenSlash();
  renderTodoList();
}

// 수정 버튼을 누른 Todo를 인라인 입력 모드로 바꾼다.
function handleStartEditTodo(event) {
  const todoId = getTodoIdFromButton(event.currentTarget);
  const selectedTodo = todos.find((todo) => todo.id === todoId);

  if (!selectedTodo) {
    return;
  }

  editingTodoId = selectedTodo.id;
  showMessage("");
  renderTodoList();
  focusEditingInput(selectedTodo.id);
}

// 수정 모드에서 저장 버튼을 누르면 입력값을 검증하고 Todo 내용을 갱신한다.
function handleSaveTodo(event) {
  const todoId = getTodoIdFromButton(event.currentTarget);
  saveEditedTodo(todoId);
}

// 수정 중인 Todo 내용을 저장한다.
function saveEditedTodo(todoId) {
  const selectedTodo = todos.find((todo) => todo.id === todoId);

  if (!selectedTodo) {
    return;
  }

  const trimmedText = getEditingInputValue(todoId);

  if (trimmedText === "") {
    showMessage("수정할 내용이 비어있으면 안 돼.");
    focusEditingInput(todoId);
    return;
  }

  selectedTodo.text = trimmedText;
  editingTodoId = null;
  showMessage("");
  saveTodosToLocalStorage();
  playScreenSlash();
  renderTodoList();
}

// 수정 취소 시 기존 Todo 내용을 유지하고 일반 보기로 되돌린다.
function handleCancelEditTodo() {
  editingTodoId = null;
  showMessage("");
  renderTodoList();
}

// 수정 입력창에서는 Enter로 저장하고 Escape로 취소할 수 있게 한다.
function handleEditInputKeyDown(event) {
  const todoId = event.currentTarget.closest(".todo-item").dataset.todoId;

  if (event.key === "Enter") {
    saveEditedTodo(todoId);
  }

  if (event.key === "Escape") {
    handleCancelEditTodo();
  }
}

// 완료 버튼을 누르면 completed 값을 반전해 취소선을 켜고 끈다.
function handleToggleTodo(event) {
  const todoId = getTodoIdFromButton(event.currentTarget);
  const selectedTodo = todos.find((todo) => todo.id === todoId);

  if (!selectedTodo) {
    return;
  }

  selectedTodo.completed = !selectedTodo.completed;
  showMessage("");
  saveTodosToLocalStorage();
  playScreenSlash();
  renderTodoList();
}

// 삭제 버튼을 누른 Todo만 배열에서 제거한다.
function handleDeleteTodo(event) {
  const todoId = getTodoIdFromButton(event.currentTarget);
  todos = todos.filter((todo) => todo.id !== todoId);
  editingTodoId = null;
  showMessage("");
  saveTodosToLocalStorage();
  playScreenSlash();
  renderTodoList();
}

// 폼 제출 시 입력값이 비어 있으면 안내하고, 값이 있으면 Todo를 생성한다.
function handleTodoFormSubmit(event) {
  event.preventDefault();

  const todoText = getTrimmedInputValue();

  if (todoText === "") {
    showMessage("Todo 내용을 입력해야 추가할 수 있어.");
    todoInput.focus();
    return;
  }

  addTodo(todoText);
}

// 필터 탭을 누르면 선택 필터를 바꾸고 목록을 다시 그린다.
function handleFilterTabClick(event) {
  currentFilter = event.currentTarget.dataset.filter;
  editingTodoId = null;
  showMessage("");
  playScreenSlash();
  renderTodoList();
}

// 주간 날짜 버튼을 누르면 해당 날짜의 Todo만 보이도록 선택 날짜를 바꾼다.
function handleWeekDateClick(event) {
  selectedDate = createDateFromDateKey(event.currentTarget.dataset.date);
  editingTodoId = null;
  showMessage("");
  playScreenSlash();
  renderTodoList();
}

// 이전/다음 버튼으로 선택 날짜를 한 주씩 이동한다.
function moveSelectedWeek(weekDelta) {
  selectedDate = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate() + weekDelta * 7
  );
  editingTodoId = null;
  showMessage("");
  playScreenSlash();
  renderTodoList();
}

previousDateButton.addEventListener("click", () => {
  moveSelectedWeek(-1);
});

nextDateButton.addEventListener("click", () => {
  moveSelectedWeek(1);
});

filterTabs.forEach((tab) => {
  tab.addEventListener("click", handleFilterTabClick);
});
todoForm.addEventListener("submit", handleTodoFormSubmit);
renderTodoList();
