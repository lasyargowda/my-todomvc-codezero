"use strict";

const htmlEscapes = {
    "&": "&amp",
    "<": "&lt",
    ">": "&gt",
    '"': "&quot",
    "'": "&#x27",
    "`": "&#x60",
};

const reUnescapedHtml = /[&<>"'`]/g;
const reHasUnescapedHtml = new RegExp(reUnescapedHtml.source);
const categories = ["Work", "Personal", "Shopping", "Study"];

const escape = (str) => str && reHasUnescapedHtml.test(str) ? str.replace(reUnescapedHtml, escapeHtmlChar) : str;
const escapeHtmlChar = (chr) => htmlEscapes[chr];

const categoryOptions = (category) => [
    `<option value="" ${category ? "" : "selected"}>No category</option>`,
    ...categories.map((value) => `<option value="${value}" ${category === value ? "selected" : ""}>${value}</option>`),
].join("");

const createTodoItem = ({ id, title, completed, checked, priority, dueDate, category }) => `
<li data-id="${id}" class="${completed}">
    <div class="view">
        <input class="toggle" type="checkbox" ${checked}>
        <label><span class="todo-title">${title}</span><span class="priority-label priority-${priority.toLowerCase()}">${priority}</span>${dueDate ? `<span class="due-date-label">Due ${dueDate}</span>` : `<button type="button" class="due-date-label due-date-empty">Add due date</button>`}<input class="due-date-edit" type="date" value="${dueDate}" aria-label="Edit due date"><button type="button" class="category-label ${category ? `category-${category.toLowerCase()}` : "category-empty"}">${category || "Add category"}</button><select class="category-edit" aria-label="Edit category">${categoryOptions(category)}</select></label>
        <button class="destroy"></button>
    </div>
</li>
`;

class Template {
    /**
     * Creates an <li> HTML string and returns it for placement in your app.
     *
     * NOTE: In real life you should be using a templating engine such as Mustache
     * or Handlebars, however, this is a vanilla JS example.
     *
     * @param {object} data The object containing keys you want to find in the
     *                      template to replace.
     * @returns {string} HTML String of an <li> element
     *
     * @example
     * view.show({
     *  id: 1,
     *  title: "Hello World",
     *  completed: 0,
     * })
     */
    show(data) {
        let view = "";

        data.reverse().forEach((item, index) => {
            const priority = ["High", "Medium", "Low"].includes(item.priority) ? item.priority : "Medium";
            const category = categories.includes(item.category) ? item.category : "";

            view += createTodoItem({
                id: item.id,
                title: escape(item.title),
                completed: item.completed ? "completed" : "",
                checked: item.completed ? "checked" : "",
                priority,
                dueDate: item.dueDate ? escape(item.dueDate) : "",
                category,
            });
        });

        return view;
    }

    /**
     * Displays a counter of how many to dos are left to complete
     *
     * @param {number} activeTodos The number of active todos.
     * @returns {string} String containing the count
     */
    itemCounter(activeTodos) {
        const plural = activeTodos === 1 ? "" : "s";
        return `<strong>${activeTodos}</strong> item${plural} left`;
    }

    /**
     * Updates the text within the "Clear completed" button
     *
     * @param  {[type]} completedTodos The number of completed todos.
     * @returns {string} String containing the count
     */
    clearCompletedButton(completedTodos) {
        return completedTodos > 0 ? "Clear completed" : "";
    }
}

export default Template;
