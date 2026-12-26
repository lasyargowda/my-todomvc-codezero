describe("Vanilla ES6 task categories", () => {
    const addTodo = (title, category) => {
        if (category)
            cy.get(".new-todo-category").select(category);

        cy.get(".new-todo").type(`${title}{enter}`);
    };

    beforeEach(() => {
        cy.visit("/");
    });

    it("assigns categories and persists them after reload", () => {
        ["Work", "Personal", "Shopping", "Study"].forEach((category) => {
            addTodo(`${category} task`, category);
        });
        addTodo("Uncategorized task");

        ["Work", "Personal", "Shopping", "Study"].forEach((category) => {
            cy.contains(".todo-list li", `${category} task`)
                .find(".category-label")
                .should("have.text", category);
        });
        cy.contains(".todo-list li", "Uncategorized task")
            .find(".category-label")
            .should("have.text", "Add category");

        cy.window().then((window) => {
            const { todos } = JSON.parse(window.localStorage.getItem("javascript-es6-webpack"));
            expect(todos.map((todo) => todo.category)).to.deep.equal(["Work", "Personal", "Shopping", "Study", ""]);
        });

        cy.reload();
        cy.contains(".todo-list li", "Work task").find(".category-label").should("have.text", "Work");
        cy.contains(".todo-list li", "Study task").find(".category-label").should("have.text", "Study");
    });

    it("edits and removes a task category", () => {
        addTodo("Categorized task", "Work");

        cy.contains(".todo-list li", "Categorized task").find(".category-label").click();
        cy.contains(".todo-list li", "Categorized task").find(".category-edit").select("Study");
        cy.contains(".todo-list li", "Categorized task").find(".category-label").should("have.text", "Study");

        cy.contains(".todo-list li", "Categorized task").find(".category-label").click();
        cy.contains(".todo-list li", "Categorized task").find(".category-edit").select("");
        cy.contains(".todo-list li", "Categorized task")
            .find(".category-label")
            .should("have.text", "Add category")
            .and("have.class", "category-empty");

        cy.reload();
        cy.contains(".todo-list li", "Categorized task")
            .find(".category-label")
            .should("have.text", "Add category")
            .and("have.class", "category-empty");

        cy.window().then((window) => {
            const { todos } = JSON.parse(window.localStorage.getItem("javascript-es6-webpack"));
            expect(todos[0].category).to.equal("");
        });
    });

    it("preserves categories through title editing, completion, filtering, and reload", () => {
        cy.get(".new-todo-priority").select("High");
        cy.get(".new-todo-due-date").type("2027-01-15");
        addTodo("Original task", "Personal");

        cy.contains(".todo-list li", "Original task").find(".todo-title").dblclick();
        cy.get(".todo-list li .edit").clear().type("Edited task{enter}");
        cy.contains(".todo-list li", "Edited task").find(".category-label").should("have.text", "Personal");

        cy.contains(".todo-list li", "Edited task").find(".toggle").check();
        cy.contains(".filters a", "Completed").click();
        cy.contains(".todo-list li", "Edited task")
            .should("have.class", "completed")
            .find(".category-label").should("have.text", "Personal");

        cy.contains(".filters a", "Active").click();
        cy.contains(".todo-list li", "Edited task").should("not.exist");
        cy.contains(".filters a", "All").click();
        cy.contains(".todo-list li", "Edited task").find(".category-label").should("have.text", "Personal");

        cy.window().then((window) => {
            const { todos } = JSON.parse(window.localStorage.getItem("javascript-es6-webpack"));
            expect(todos[0]).to.include({
                title: "Edited task",
                category: "Personal",
                priority: "High",
                dueDate: "2027-01-15",
                completed: true,
            });
        });

        cy.reload();
        cy.contains(".todo-list li", "Edited task")
            .find(".category-label")
            .should("have.text", "Personal");
    });
});
