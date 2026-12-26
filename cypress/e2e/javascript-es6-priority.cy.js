describe("Vanilla ES6 task priorities", () => {
    const addTodo = (title, priority, dueDate) => {
        if (priority)
            cy.get(".new-todo-priority").select(priority);
        if (dueDate)
            cy.get(".new-todo-due-date").type(dueDate);

        cy.get(".new-todo").type(`${title}{enter}`);
    };

    beforeEach(() => {
        cy.visit("/");
    });

    it("assigns all priorities and preserves them after reload", () => {
        cy.get(".new-todo-priority").should("have.value", "Medium");

        addTodo("Default priority");
        addTodo("High priority", "High");
        addTodo("Low priority", "Low");

        cy.contains(".todo-list li", "Default priority").find(".priority-label").should("have.text", "Medium");
        cy.contains(".todo-list li", "High priority").find(".priority-label").should("have.text", "High");
        cy.contains(".todo-list li", "Low priority").find(".priority-label").should("have.text", "Low");

        cy.window().then((window) => {
            const { todos } = JSON.parse(window.localStorage.getItem("javascript-es6-webpack"));
            expect(todos.map((todo) => todo.priority)).to.deep.equal(["Medium", "High", "Low"]);
        });

        cy.reload();

        cy.contains(".todo-list li", "Default priority").find(".priority-label").should("have.text", "Medium");
        cy.contains(".todo-list li", "High priority").find(".priority-label").should("have.text", "High");
        cy.contains(".todo-list li", "Low priority").find(".priority-label").should("have.text", "Low");
    });

    it("keeps priorities through completion, filtering, editing, and deletion", () => {
        addTodo("High task", "High");
        addTodo("Medium task");
        addTodo("Low task", "Low");

        cy.contains(".todo-list li", "High task").find(".toggle").check();
        cy.contains(".filters a", "Completed").click();
        cy.contains(".todo-list li", "High task").find(".priority-label").should("have.text", "High");

        cy.contains(".filters a", "Active").click();
        cy.contains(".todo-list li", "Medium task").find(".todo-title").dblclick();
        cy.get(".todo-list li .edit").clear().type("Edited task{enter}");
        cy.contains(".todo-list li", "Edited task").find(".priority-label").should("have.text", "Medium");

        cy.contains(".todo-list li", "Low task").find(".destroy").click({ force: true });
        cy.contains(".todo-list li", "Low task").should("not.exist");

        cy.contains(".filters a", "All").click();
        cy.reload();
        cy.contains(".todo-list li", "High task").should("have.class", "completed")
            .find(".priority-label").should("have.text", "High");
        cy.contains(".todo-list li", "Edited task").find(".priority-label").should("have.text", "Medium");
        cy.contains(".todo-list li", "Low task").should("not.exist");
    });

    it("creates, edits, removes, and preserves due dates", () => {
        addTodo("Dated task", "High", "2026-12-31");
        addTodo("Undated task", "Medium");

        cy.contains(".todo-list li", "Dated task")
            .find(".due-date-label")
            .should("have.text", "Due 2026-12-31");
        cy.contains(".todo-list li", "Undated task")
            .find(".due-date-label")
            .should("have.text", "Add due date");

        cy.window().then((window) => {
            const { todos } = JSON.parse(window.localStorage.getItem("javascript-es6-webpack"));
            expect(todos.find((todo) => todo.title === "Dated task").dueDate).to.equal("2026-12-31");
            expect(todos.find((todo) => todo.title === "Undated task").dueDate).to.equal("");
        });

        cy.reload();
        cy.contains(".todo-list li", "Dated task")
            .find(".due-date-label")
            .should("have.text", "Due 2026-12-31");

        cy.contains(".todo-list li", "Dated task").find(".due-date-label").click();
        cy.contains(".todo-list li", "Dated task").find(".due-date-edit").clear().type("2027-01-15");
        cy.contains(".todo-list li", "Dated task").find(".due-date-edit").blur();
        cy.contains(".todo-list li", "Dated task")
            .find(".due-date-label")
            .should("have.text", "Due 2027-01-15");

        cy.contains(".todo-list li", "Dated task").find(".due-date-label").click();
        cy.contains(".todo-list li", "Dated task").find(".due-date-edit").clear();
        cy.contains(".todo-list li", "Dated task").find(".due-date-edit").blur();
        cy.contains(".todo-list li", "Dated task")
            .find(".due-date-label")
            .should("have.text", "Add due date");

        cy.reload();
        cy.window().then((window) => {
            const { todos } = JSON.parse(window.localStorage.getItem("javascript-es6-webpack"));
            expect(todos.find((todo) => todo.title === "Dated task").dueDate).to.equal("");
        });
    });
});
