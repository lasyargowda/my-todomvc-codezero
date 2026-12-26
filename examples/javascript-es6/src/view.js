/* eslint no-invalid-this: 0, complexity:[2, 9] */
import { qs, qsa, $on, $parent, $delegate } from "./helpers";

const ENTER_KEY = 13;
const ESCAPE_KEY = 27;

const _setFilter = (currentPage) => {
    qs(".filters .selected").className = "";
    qs(`.filters [href="#/${currentPage}"]`).className = "selected";
};

const _elementComplete = (id, completed) => {
    const listItem = qs(`[data-id="${id}"]`);

    if (!listItem)
        return;

    listItem.className = completed ? "completed" : "";

    // In case it was toggled from an event and not by clicking the checkbox
    qs("input", listItem).checked = completed;
};

const _editItem = (id, title, dueDate) => {
    const listItem = qs(`[data-id="${id}"]`);

    if (!listItem)
        return;

    listItem.className = `${listItem.className} editing`;

    const input = document.createElement("input");
    input.className = "edit";

    listItem.appendChild(input);
    input.focus();
    input.value = title;

    const dueDateInput = document.createElement("input");
    dueDateInput.className = "edit-due-date";
    dueDateInput.type = "date";
    dueDateInput.value = dueDate || "";
    listItem.appendChild(dueDateInput);
};

const _editItemDone = (id, title, dueDate) => {
    const listItem = qs(`[data-id="${id}"]`);

    if (!listItem)
        return;

    const input = qs("input.edit", listItem);
    if (input)
        listItem.removeChild(input);

    const dueDateInput = qs("input.edit-due-date", listItem);
    if (dueDateInput)
        listItem.removeChild(dueDateInput);

    listItem.className = listItem.className.replace(" editing", "");

    qsa("label .todo-title", listItem).forEach((titleElement) => {
        titleElement.textContent = title;
    });

    const dueDateElement = qs("label .due-date-label", listItem);
    if (dueDateElement) {
        dueDateElement.textContent = dueDate ? `Due ${dueDate}` : "";
        dueDateElement.style.display = dueDate ? "inline-block" : "none";
    }
};

const _editDueDateDone = (id, dueDate) => {
    const listItem = qs(`[data-id="${id}"]`);
    if (!listItem)
        return;

    listItem.className = listItem.className.replace(" editing-due-date", "");

    const dueDateElement = qs("label .due-date-label", listItem);
    if (dueDateElement) {
        dueDateElement.textContent = dueDate ? `Due ${dueDate}` : "Add due date";
        dueDateElement.style.display = "inline-block";
        dueDateElement.classList.toggle("due-date-empty", !dueDate);
    }

    const dueDateInput = qs("input.due-date-edit", listItem);
    if (dueDateInput) {
        dueDateInput.value = dueDate || "";
    }
};

const _editDueDate = (id, dueDate) => {
    const listItem = qs(`[data-id="${id}"]`);
    if (!listItem)
        return;

    listItem.className = `${listItem.className} editing-due-date`;
    const dueDateInput = qs("input.due-date-edit", listItem);
    if (dueDateInput) {
        dueDateInput.value = dueDate || "";
        dueDateInput.focus();
    }
};

const _editCategory = (id, category) => {
    const listItem = qs(`[data-id="${id}"]`);
    if (!listItem)
        return;

    listItem.className = `${listItem.className} editing-category`;
    const categoryInput = qs("select.category-edit", listItem);
    categoryInput.value = category || "";
    categoryInput.focus();
};

const _editCategoryDone = (id, category) => {
    const listItem = qs(`[data-id="${id}"]`);
    if (!listItem)
        return;

    listItem.className = listItem.className.replace(" editing-category", "");
    const categoryLabel = qs("label .category-label", listItem);
    const categoryInput = qs("select.category-edit", listItem);
    const validCategory = ["Work", "Personal", "Shopping", "Study"].includes(category) ? category : "";

    categoryLabel.textContent = validCategory || "Add category";
    categoryLabel.className = `category-label ${validCategory ? `category-${validCategory.toLowerCase()}` : "category-empty"}`;
    categoryInput.value = validCategory;
};

const _itemId = (element) => {
    const li = $parent(element, "li");
    return parseInt(li.dataset.id, 10);
};

const _removeItem = (id, list) => {
    const elem = qs(`[data-id="${id}"]`);

    if (elem)
        list.removeChild(elem);
};

/**
 * View that abstracts away the browser's DOM completely.
 * It has two simple entry points:
 *
 *   - bind(eventName, handler)
 *     Takes a todo application event and registers the handler
 *   - render(command, parameterObject)
 *     Renders the given command with the options
 */
export default class View {
    constructor(template) {
        this.template = template;

        this.$todoList = qs(".todo-list");
        this.$todoItemCounter = qs(".todo-count");
        this.$clearCompleted = qs(".clear-completed");
        this.$main = qs(".main");
        this.$footer = qs(".footer");
        this.$toggleAllInput = qs(".toggle-all");
        this.$toggleAll = qs(".toggle-all-label");
        this.$newTodo = qs(".new-todo");
        this.$newTodoPriority = qs(".new-todo-priority");
        this.$newTodoDueDate = qs(".new-todo-due-date");
        this.$newTodoCategory = qs(".new-todo-category");

        this.render = this.render.bind(this);
        this.bindCallback = this.bindCallback.bind(this);
    }

    _clearCompletedButton(completedCount, visible) {
        this.$clearCompleted.innerHTML = this.template.clearCompletedButton(completedCount);
        this.$clearCompleted.style.display = visible ? "block" : "none";
    }

    // eslint-disable-next-line complexity
    render(viewCmd, parameter) {
        switch (viewCmd) {
            case "showEntries":
                this.$todoList.innerHTML = this.template.show(parameter);
                break;
            case "updateElementCount":
                this.$todoItemCounter.innerHTML = this.template.itemCounter(parameter);
                break;
            case "contentBlockVisibility":
                this.$main.style.display = this.$footer.style.display = parameter.visible ? "block" : "none";
                break;
            case "toggleAll":
                this.$toggleAllInput.checked = parameter.checked;
                break;
            case "clearNewTodo":
                this.$newTodo.value = "";
                this.$newTodoPriority.value = "Medium";
                this.$newTodoDueDate.value = "";
                this.$newTodoCategory.value = "";
                break;
            case "removeItem":
                _removeItem(parameter, this.$todoList);
                break;
            case "setFilter":
                _setFilter(parameter);
                break;
            case "elementComplete":
                _elementComplete(parameter.id, parameter.completed);
                break;
            case "editItem":
                _editItem(parameter.id, parameter.title, parameter.dueDate);
                break;
            case "editItemDone":
                _editItemDone(parameter.id, parameter.title, parameter.dueDate);
                break;
            case "editDueDateDone":
                _editDueDateDone(parameter.id, parameter.dueDate);
                break;
            case "editDueDate":
                _editDueDate(parameter.id, parameter.dueDate);
                break;
            case "editCategory":
                _editCategory(parameter.id, parameter.category);
                break;
            case "editCategoryDone":
                _editCategoryDone(parameter.id, parameter.category);
                break;
            case "clearCompletedButton":
                this._clearCompletedButton(parameter.completed, parameter.visible, this.clearCompletedButton);
                break;
        }
    }

    bindCallback(event, handler) {
        switch (event) {
            case "newTodo":
                $on(this.$newTodo, "change", () => handler({
                    title: this.$newTodo.value,
                    priority: this.$newTodoPriority.value,
                    dueDate: this.$newTodoDueDate.value,
                    category: this.$newTodoCategory.value,
                }));
                break;
            case "removeCompleted":
                $on(this.$clearCompleted, "click", handler);
                break;
            case "toggleAll":
                $on(this.$toggleAll, "click", () => {
                    this.$toggleAllInput.click();
                    handler({ completed: this.$toggleAllInput.checked });
                });
                break;
            case "itemEdit":
                $delegate(this.$todoList, "li .todo-title", "dblclick", (e) => handler({ id: _itemId(e.target) }));
                break;
            case "itemDueDateEdit":
                $delegate(this.$todoList, "li .due-date-label", "click", (e) => handler({ id: _itemId(e.target) }));
                break;
            case "itemCategoryEdit":
                $delegate(this.$todoList, "li .category-label", "click", (e) => handler({ id: _itemId(e.target) }));
                break;
            case "itemCategorySave":
                $delegate(this.$todoList, "li .category-edit", "change", (e) => handler({
                    id: _itemId(e.target),
                    category: e.target.value,
                }));
                break;
            case "itemRemove":
                $delegate(this.$todoList, ".destroy", "click", (e) => handler({ id: _itemId(e.target) }));
                break;
            case "itemToggle":
                $delegate(this.$todoList, ".toggle", "click", (e) => handler({ id: _itemId(e.target), completed: e.target.checked }));
                break;
            case "itemEditDone":
                $delegate(this.$todoList, "li .edit", "blur", function (e) {
                    if (!e.target.dataset.iscanceled) {
                        const listItem = $parent(e.target, "li");
                        const dueDateInput = qs("input.edit-due-date", listItem);
                        handler({
                            id: _itemId(e.target),
                            title: e.target.value,
                            dueDate: dueDateInput ? dueDateInput.value : "",
                        });
                    }
                });
                $delegate(this.$todoList, "li .edit", "keypress", function (e) {
                    if (e.keyCode === ENTER_KEY)
                        e.target.blur();
                });
                break;
            case "itemDueDateSave":
                $delegate(this.$todoList, "li .due-date-edit", "change", (e) => handler({
                    id: _itemId(e.target),
                    dueDate: e.target.value,
                }));
                break;
            case "itemEditCancel":
                $delegate(this.$todoList, "li .edit, li .edit-due-date", "keyup", (e) => {
                    if (e.keyCode === ESCAPE_KEY) {
                        e.target.dataset.iscanceled = true;
                        e.target.blur();
                        handler({ id: _itemId(e.target) });
                    }
                });
                break;
        }
    }
}
