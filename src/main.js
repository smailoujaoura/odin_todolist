import "./styles.css"
import { formatDistanceToNow, isToday, isTomorrow, isYesterday } from "date-fns";
import { modalsController } from "./modals.js";

function capitalizeFirst(str) {
	return str.charAt(0).toUpperCase() + str.slice(1);
}

export class Logger {
	static projectsContainer = document.querySelector(".projects");
	static completedTasksContainer = document.querySelector(".completed-tasks");
	static ongoingTasksContainer = document.querySelector(".ongoing-tasks");

	static showProjects(projects) {
		Logger.projectsContainer.innerHTML = "";
		projects.forEach((proj) => {
			Logger.projectsContainer.appendChild(proj.node);
		});
	}

	static showTasks(tasks) {
		Logger.completedTasksContainer.innerHTML = "";
		Logger.ongoingTasksContainer.innerHTML = "";
		tasks.forEach((task) => {
			if (task.finished) {
				Logger.completedTasksContainer.appendChild(task.node);
			} else {
				Logger.ongoingTasksContainer.appendChild(task.node);
			}
		})
	}
}

function getRelativeDateLabel(dateString) {
	const date = new Date(dateString);

	if (isToday(date))
		return "Today";
	else if (isTomorrow(date))
		return "Tomorrow";
	else if (isYesterday(date))
		return "Yesterday";

	return formatDistanceToNow(date, { addSuffix: true });
}

export class Task {
	constructor(title, dueDate, priority) {
		this.title = title;
		this.dueDate = dueDate;
		this.priority = priority;
		this.finished = false;
		this.node = this.#getNode();
		this.node.taskInstance = this;
	}

	editTask(newTitle, newDueDate, newPriority) {
		this.title = newTitle;
		this.dueDate = newDueDate;
		this.priority = newPriority;

		const titleEl = this.node.querySelector(".tasks__pane__title");
		const priorityEl = this.node.querySelector(".tasks__pane__priority");
		const deadlineEl = this.node.querySelector(".tasks__pane__deadline");

		titleEl.textContent = this.title;
		priorityEl.textContent = this.priority;
		priorityEl.className = `tasks__pane__priority ${this.priority}`;
		deadlineEl.textContent = capitalizeFirst(getRelativeDateLabel(this.dueDate))
	}

	#getHtml() {
		return `
			<div class="tasks__pane">
				<div class="tasks__pane__details">
					<div class="title-priority-group">
						<div class="tasks__pane__title">${this.title}</div>
						<div class="tasks__pane__priority ${this.priority}">${this.priority}</div>
					</div>
					<div class="tasks__pane__deadline">${capitalizeFirst(getRelativeDateLabel(this.dueDate))}</div>
				</div>
				<div class="tasks__pane__actions">
					<button class="mark-task"></button>
					<button class="edit-task"></button>
					<button class="delete-task"></button>
				</div>
			</div>
		`;
	}

	#getNode() {
		const template = document.createElement("div");
		template.innerHTML = this.#getHtml().trim();
		return template.firstElementChild;
	}
}

export class Project {
	constructor(name) {
		this.tasks = [];
		this.name = name;
		this.node = this.#getNode();
		this.node.projectInstance = this;
	}

	addTask(title, dueDate, priority) {
		const task = new Task(title, dueDate, priority);
		this.tasks.push(task);
		Logger.showTasks(this.tasks);
	}

	removeTask(task) {
		const taskIndex = this.tasks.findIndex(currTask => task === currTask);
		if (taskIndex !== -1) {
			this.tasks.splice(taskIndex, 1);
			Logger.showTasks(this.tasks);
		}
	}

	editTask(task, newTitle, newDueDate, newPriority) {
		const taskItem = this.tasks.find(currTask => currTask === task);
		if (taskItem) {
			taskItem.editTask(newTitle, newDueDate, newPriority);
		}
	}

	markTask(task) {
		const foundTask = this.tasks.find((currTask) => task === currTask);
		if (foundTask) {
			foundTask.finished = true;
			Logger.showTasks(this.tasks);
		}
	}

	#getHtml() {
		return `
			<div>${this.name}</div>
		`;
	}

	#getNode() {
		const template = document.createElement("div");
		template.innerHTML = this.#getHtml().trim();
		return template.firstElementChild;
	}
}

function updateDefaultProject(newDefault, oldDefault) {
	if (newDefault === oldDefault)
		return;
	if (newDefault)
		newDefault.node.classList.add("selected-project");
	if (oldDefault)
		oldDefault.node.classList.remove("selected-project");

}

export const projectManager = (() => {
	const projects = [];
	let selected = null;

	function saveState() {
		const allProjects = projectManager.getAllProjects();
		const data = allProjects.map(project => ({
			name: project.name,
			tasks: project.tasks.map(task => ({
				title: task.title,
				dueDate: task.dueDate,
				priority: task.priority,
				finished: task.finished
			}))
		}));
		localStorage.setItem("projectsData", JSON.stringify(data));
	}

	function newProject(name) {
		if (name === "Default" && projects.length > 0) {
			return;
		}
		const project = new Project(name);
		projects.push(project);
		selected = project;
		selected.node.classList.add("selected-project", "project");
		if (name === "Default") {
			selected.node.classList.add("projects__default");
		} else {
			selected.node.classList.add("projects__added");
		}
		Logger.showProjects(projects);
		Logger.showTasks(selected.tasks);
		return project;
	}

	(function loadState() {
		const data = JSON.parse(localStorage.getItem("projectsData"));
		if (data) {
			data.forEach(projData => {
				const project = newProject(projData.name);
				projData.tasks.forEach(taskData => {
					project.addTask(taskData.title, taskData.dueDate, taskData.priority);
					const task = project.tasks[project.tasks.length - 1];
					task.finished = taskData.finished;
				});
				if (projects[0])
					setSelectedProject(projects[0]);
			});
		}
	})();
	newProject("Default");

	function getProjectByRoute(route) {
		return projects.find(p => p.name.toLowerCase() === route.toLowerCase());
	}

	function getSelectedProject() {
		return selected;
	}

	function getAllProjects() {
		return projects;
	}

	function setSelectedProject(project) {
		updateDefaultProject(project, selected);
		selected = project;
		Logger.showTasks(project.tasks);
	}

	function removeProject(project) {
		if (project.name === "Default")
			return;
		setSelectedProject(projects[0]);
		const projectIndex = projects.findIndex((proj) => proj === project);
		if (projectIndex !== -1) {
			projects.splice(projectIndex, 1);
			console.log("REMOVED A PROJECT");
		}
		Logger.showProjects(projects);
	}

	return {
		newProject,
		getProjectByRoute,
		getSelectedProject,
		getAllProjects,
		setSelectedProject,
		saveState,
		removeProject
	};
})();

const newTaskForm = document.querySelector(".new-task-form");
newTaskForm.addEventListener("submit", (event) => {
	event.preventDefault();

	const formData = new FormData(event.target);
	const title = formData.get("task-title");
	const dueDate = formData.get("task-deadline");
	const priority = formData.get("task-priority");

	const project = projectManager.getSelectedProject();
	project.addTask(title, dueDate, priority);

	modalsController.closeTaskModal();
	newTaskForm.reset();
})

const newProjectForm = document.querySelector(".new-project-form");
newProjectForm.addEventListener("submit", (event) => {
	event.preventDefault();

	const formData = new FormData(event.target);
	const title = formData.get("project-title");

	const selectedProject = projectManager.getSelectedProject();
	selectedProject.node.classList.remove("selected-project");
	
	projectManager.newProject(title);

	modalsController.closeProjectModal();
	newProjectForm.reset();
});

const allProjects = document.querySelector(".projects");
allProjects.addEventListener("click", (event) => {
	const clicked = event.target.closest(".project");
	if (clicked?.projectInstance) {
		projectManager.setSelectedProject(clicked.projectInstance);
	}
});

const allTasksActions = document.querySelector(".main");
const editTaskForm = document.querySelector(".edit-task-form");
allTasksActions.addEventListener("click", (event) => {
	const clickedTask = event.target.closest(".tasks__pane");
	if (!clickedTask)
		return;
	const selectedProject = projectManager.getSelectedProject();
	const taskInstance = clickedTask.taskInstance;
	
	const clickedMark = event.target.closest(".mark-task");
	const clickedEdit = event.target.closest(".edit-task");
	const clickedDelete = event.target.closest(".delete-task");
	
	if (clickedMark) {
		taskInstance.finished = !taskInstance.finished;
	} else if (clickedEdit) {
		modalsController.showEditTaskModal();
		editTaskForm.querySelector("#edit-task-title").value = taskInstance.title;
		editTaskForm.querySelector("#edit-task-deadline").value = taskInstance.dueDate;
		editTaskForm.querySelector("#edit-task-priority").value = taskInstance.priority;
		window.selectedTask = taskInstance;
		editTaskForm.querySelector(".edit-task-cancel").addEventListener("click", (event) => {
			modalsController.closeEditTaskModal();
			window.selectedTask = null;
		});
	} else if (clickedDelete) {
		projectManager.getSelectedProject().removeTask(taskInstance);
	}
	Logger.showTasks(selectedProject.tasks);
});

editTaskForm.addEventListener("submit", (event) => {
	event.preventDefault();

	const taskInstance = window.selectedTask;

	const title = editTaskForm.querySelector("#edit-task-title").value;
	const dueDate = editTaskForm.querySelector("#edit-task-deadline").value;
	const priority = editTaskForm.querySelector("#edit-task-priority").value;
	taskInstance.editTask(title, dueDate, priority);

	modalsController.closeEditTaskModal();
	Logger.showTasks(projectManager.getSelectedProject().tasks);
	window.selectedTask = null;
});
window.addEventListener("beforeunload", projectManager.saveState);

const defaultsAlreadyCreated = JSON.parse(localStorage.getItem("defaults"));
if (!defaultsAlreadyCreated?.state) {
	const project1 = projectManager.getAllProjects()[0];
	project1.addTask("Finish quarterly report", "2025-10-09", "high");
	project1.addTask("Team meeting preparation", "2025-10-10", "medium");
	project1.addTask("Code review for new feature", "2025-10-08", "high");
	project1.addTask("Update project documentation", "2025-10-15", "low");
	projectManager.setSelectedProject(projectManager.getAllProjects()[0]);
	
	const project2 = projectManager.newProject("Personal");
	project2.addTask("Grocery shopping", "2025-10-08", "medium");
	project2.addTask("Call dentist for appointment", "2025-10-09", "high");
	project2.addTask("Finish reading book", "2025-10-20", "low");
	project2.addTask("Plan weekend trip", "2025-10-12", "medium");
	projectManager.setSelectedProject(projectManager.getAllProjects()[0]);
	
	const project3 = projectManager.newProject("Learning");
	project3.addTask("Complete JavaScript course module", "2025-10-11", "high");
	project3.addTask("Practice coding challenges", "2025-10-10", "medium");
	project3.addTask("Read documentation on APIs", "2025-10-14", "low");
	project3.addTask("Build side project", "2025-10-25", "high");
	projectManager.setSelectedProject(projectManager.getAllProjects()[0]);	
	
	localStorage.setItem("defaults", JSON.stringify({state: true}));
}

allProjects.addEventListener("contextmenu", (event) => {
	event.preventDefault();

	const clickedProject = event.target.closest(".project");
	if (!clickedProject)
		return;

	const menu = document.querySelector(".custom-context-menu");
	menu.style.top = `${event.clientY}px`;
	menu.style.left = `${event.clientX}px`;
	menu.classList.add("visible");
	menu.relatedProject = clickedProject;
});

document.addEventListener("click", (event) => {

	const menu = document.querySelector(".custom-context-menu");

	if (event.target.classList.contains("delete-project")) {
		if (menu.relatedProject?.projectInstance) {
			projectManager.removeProject(menu.relatedProject.projectInstance);
		}
	}

	menu.classList.remove("visible");
	menu.relatedProject = null;
});

// document.querySelector("")