export const modalsController = (() => {
	const projectDialog = document.querySelector("#new-project-dialog");
	const taskDialog = document.querySelector("#new-task-dialog");
	const editTaskDialog = document.querySelector("#edit-task-dialog");
	const newTaskBtn = document.querySelector(".new-task");
	const newProjectBtn = document.querySelector(".new-project");
	const closeDialogBtns = document.querySelectorAll(".close");
	const cancelProjectBtn = document.querySelector(".project-popup__form__actions__cancel");
	
	newTaskBtn.addEventListener("click", () => {
		taskDialog.showModal();
	});
	
	newProjectBtn.addEventListener("click", () => {
		projectDialog.showModal();
	});
	
	closeDialogBtns.forEach(btn => {
		btn.addEventListener("click", () => {
			projectDialog.close();
			taskDialog.close();
			editTaskDialog.close();
		});
	});
	
	const cancelTaskBtn = document.querySelector(".task-popup__form__actions__cancel");
	cancelTaskBtn.addEventListener("click", () => {
		taskDialog.close();
		
	});
	
	cancelProjectBtn.addEventListener("click", () => {
		projectDialog.close();
	});

	return {
		closeTaskModal: () => taskDialog.close(),
		closeProjectModal: () => projectDialog.close(),
		closeEditTaskModal: () => editTaskDialog.close(),
		showEditTaskModal: () => editTaskDialog.showModal()
	}
})();


